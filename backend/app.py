from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt
import pandas as pd
import joblib
from pymongo import MongoClient
import datetime
from datetime import timedelta
import subprocess
import math
import json
import tempfile
import os

app = Flask(__name__)
app.config['JWT_SECRET_KEY'] = 'edupredict-secret-key-2026-aptech-bigdata'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=8)
CORS(app)
jwt = JWTManager(app)

mongo = MongoClient('mongodb://localhost:27017/')
db = mongo['edupredict']

model = joblib.load(r'C:\edupredict\models\dropout_model.pkl')
df_global = pd.read_csv(r'C:\edupredict\data\students.csv')

LOCAL_CSV  = r'C:\edupredict\data\students.csv'
HDFS_RAW   = '/edupredict/raw/students.csv'
HDFS_OUT   = '/edupredict/output'
HDFS_PROC  = '/edupredict/processed'

USERS = {
    'admin':   {'password': 'admin123',   'role': 'admin'},
    'teacher': {'password': 'teacher123', 'role': 'teacher'},
    'student': {'password': 'student123', 'role': 'student'},
    'analyst': {'password': 'analyst123', 'role': 'analyst'},
}

def clean_record(record):
    return {k: (None if isinstance(v, float) and math.isnan(v) else v) for k, v in record.items()}

def clean_records(records):
    return [clean_record(r) for r in records]

def encode_student(row):
    return [
        row['cgpa'],
        row['attendance_percentage'],
        row['previous_backlogs'],
        row['lms_logins'],
        row['assignment_score'],
        row['age'],
        row['semester'],
        1 if row['gender'] == 'Male' else 0,
        {'Computer Science':0,'Data Science':1,'Information Technology':2,'Software Engineering':3}.get(row['program'], 0),
        {'Low':0,'Medium':1,'High':2}.get(row['family_income'], 1),
        {'Rural':0,'Semi-Urban':1,'Urban':2}.get(row['location'], 1),
        {'High School':0,'Graduate':1,'Post Graduate':2}.get(row['parent_education'], 1),
    ]

def hdfs_put(local_path, hdfs_path):
    try:
        subprocess.run(
            ['hdfs', 'dfs', '-put', '-f', local_path, hdfs_path],
            capture_output=True, text=True, shell=True, timeout=30
        )
    except Exception:
        pass

def hdfs_put_json(data_dict, hdfs_path):
    try:
        tmp = tempfile.NamedTemporaryFile(mode='w', suffix='.json', delete=False, encoding='utf-8')
        json.dump(data_dict, tmp, indent=2, default=str)
        tmp.close()
        subprocess.run(
            ['hdfs', 'dfs', '-put', '-f', tmp.name, hdfs_path],
            capture_output=True, text=True, shell=True, timeout=30
        )
        os.unlink(tmp.name)
    except Exception:
        pass

def hdfs_ls(path):
    try:
        r = subprocess.run(
            ['hdfs', 'dfs', '-ls', path],
            capture_output=True, text=True, shell=True, timeout=15
        )
        return r.stdout.strip()
    except Exception:
        return ''

def hdfs_count(path):
    try:
        r = subprocess.run(
            ['hdfs', 'dfs', '-count', path],
            capture_output=True, text=True, shell=True, timeout=15
        )
        parts = r.stdout.strip().split()
        return {'dirs': parts[0], 'files': parts[1], 'size_bytes': parts[2]} if len(parts) >= 3 else {}
    except Exception:
        return {}

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username', '')
    password = data.get('password', '')
    if username in USERS and USERS[username]['password'] == password:
        token = create_access_token(identity=username, additional_claims={'role': USERS[username]['role']})
        db['logins'].insert_one({'username': username, 'role': USERS[username]['role'], 'timestamp': datetime.datetime.now()})
        return jsonify({'token': token, 'role': USERS[username]['role'], 'username': username})
    return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/api/auth/student-login', methods=['POST'])
def student_login():
    data = request.json
    student_id = data.get('username', '').upper()
    password = data.get('password', '')
    df = df_global
    student = df[df['student_id'] == student_id]
    if student.empty:
        return jsonify({'error': 'Student ID not found'}), 401
    num = student_id.replace('STU', '').lstrip('0') or '0'
    expected = 'pass' + num
    if password != expected and password != 'student123':
        return jsonify({'error': 'Invalid password'}), 401
    token = create_access_token(identity=student_id, additional_claims={'role': 'student', 'student_id': student_id})
    db['logins'].insert_one({'username': student_id, 'role': 'student', 'timestamp': datetime.datetime.now()})
    return jsonify({'token': token, 'role': 'student', 'username': student_id, 'student_data': clean_record(student.iloc[0].to_dict())})

@app.route('/api/my-profile', methods=['GET'])
@jwt_required()
def my_profile():
    claims = get_jwt()
    student_id = claims.get('student_id')
    if not student_id:
        return jsonify({'error': 'Not a student account'}), 403
    df = df_global
    student = df[df['student_id'] == student_id]
    if student.empty:
        return jsonify({'error': 'Student not found'}), 404
    row = student.iloc[0]
    feat = encode_student(row)
    pred = model.predict([feat])[0]
    prob = model.predict_proba([feat])[0]
    risk_labels = {0: 'LOW', 1: 'MEDIUM', 2: 'HIGH'}
    return jsonify({
        **clean_record(row.to_dict()),
        'predicted_risk':          risk_labels[pred],
        'risk_probability_low':    round(float(prob[0]) * 100, 1),
        'risk_probability_medium': round(float(prob[1]) * 100, 1),
        'risk_probability_high':   round(float(prob[2]) * 100, 1),
    })

@app.route('/api/dashboard', methods=['GET'])
@jwt_required()
def dashboard():
    df = df_global
    return jsonify({
        'total_students':  int(len(df)),
        'high_risk':       int(len(df[df['dropout_risk'] == 'HIGH'])),
        'medium_risk':     int(len(df[df['dropout_risk'] == 'MEDIUM'])),
        'low_risk':        int(len(df[df['dropout_risk'] == 'LOW'])),
        'avg_cgpa':        round(float(df['cgpa'].mean()), 2),
        'avg_attendance':  round(float(df['attendance_percentage'].mean()), 2),
        'program_dist':    df['program'].value_counts().to_dict(),
        'gender_dist':     df['gender'].value_counts().to_dict(),
        'risk_dist':       df['dropout_risk'].value_counts().to_dict(),
    })

@app.route('/api/students', methods=['GET'])
@jwt_required()
def get_students():
    df = df_global.copy()
    risk     = request.args.get('risk')
    program  = request.args.get('program')
    search   = request.args.get('search')
    page     = int(request.args.get('page', 1))
    per_page = int(request.args.get('per_page', 25))
    if risk:    df = df[df['dropout_risk'] == risk.upper()]
    if program: df = df[df['program'] == program]
    if search:  df = df[df['student_id'].str.contains(search, case=False)]
    total   = len(df)
    start   = (page - 1) * per_page
    records = clean_records(df.iloc[start:start + per_page].to_dict('records'))
    return jsonify({'total': total, 'page': page, 'students': records})

@app.route('/api/students', methods=['POST'])
@jwt_required()
def add_student():
    global df_global
    claims = get_jwt()
    if claims.get('role') not in ['admin', 'teacher']:
        return jsonify({'error': 'Access denied. Admin or Teacher only.'}), 403
    data = request.json
    required = ['student_id', 'name', 'program', 'semester', 'age', 'gender', 'family_income', 'location', 'parent_education']
    for field in required:
        if not data.get(field):
            return jsonify({'error': f'{field} is required'}), 400
    student_id = data['student_id'].strip().upper()
    if student_id in df_global['student_id'].values:
        return jsonify({'error': f'Student ID {student_id} already exists'}), 409
    new_student = {
        'student_id':            student_id,
        'name':                  data['name'].strip(),
        'program':               data['program'],
        'semester':              int(data['semester']),
        'age':                   int(data['age']),
        'gender':                data['gender'],
        'family_income':         data['family_income'],
        'location':              data['location'],
        'parent_education':      data['parent_education'],
        'cgpa':                  0.0,
        'attendance_percentage': 0.0,
        'previous_backlogs':     0,
        'lms_logins':            0,
        'assignment_score':      0,
        'dropout_risk':          'LOW',
        'enrolled_date':         datetime.datetime.now().strftime('%Y-%m-%d'),
    }
    feat = encode_student(new_student)
    pred = model.predict([feat])[0]
    risk_labels = {0: 'LOW', 1: 'MEDIUM', 2: 'HIGH'}
    new_student['dropout_risk'] = risk_labels[pred]
    new_row   = pd.DataFrame([new_student])
    df_global = pd.concat([df_global, new_row], ignore_index=True)
    df_global.to_csv(LOCAL_CSV, index=False)
    hdfs_put(LOCAL_CSV, HDFS_RAW)
    processed_path = f"{HDFS_PROC}/enrolled_{student_id}_{datetime.datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    hdfs_put_json(new_student, processed_path)
    db['students'].insert_one({**new_student, 'timestamp': datetime.datetime.now()})
    if new_student['dropout_risk'] == 'HIGH':
        db['alerts'].insert_one({
            'type':       'HIGH_RISK_ENROLLED',
            'student_id': student_id,
            'program':    new_student['program'],
            'message':    f"New student {student_id} enrolled with HIGH dropout risk.",
            'severity':   'critical',
            'read':       False,
            'timestamp':  datetime.datetime.now(),
        })
    return jsonify({
        'message':      f'Student {student_id} enrolled successfully!',
        'student':      new_student,
        'dropout_risk': new_student['dropout_risk'],
        'hdfs_raw':     HDFS_RAW,
        'hdfs_record':  processed_path,
    }), 201

@app.route('/api/students/<student_id>', methods=['GET'])
@jwt_required()
def get_student(student_id):
    df = df_global
    student = df[df['student_id'] == student_id]
    if student.empty:
        return jsonify({'error': 'Student not found'}), 404
    row  = student.iloc[0]
    feat = encode_student(row)
    pred = model.predict([feat])[0]
    prob = model.predict_proba([feat])[0]
    risk_labels = {0: 'LOW', 1: 'MEDIUM', 2: 'HIGH'}
    return jsonify({
        **clean_record(row.to_dict()),
        'predicted_risk':          risk_labels[pred],
        'risk_probability_low':    round(float(prob[0]) * 100, 1),
        'risk_probability_medium': round(float(prob[1]) * 100, 1),
        'risk_probability_high':   round(float(prob[2]) * 100, 1),
    })

@app.route('/api/predict', methods=['POST'])
@jwt_required()
def predict():
    data = request.json
    feat = [
        float(data['cgpa']),
        float(data['attendance_percentage']),
        int(data['previous_backlogs']),
        int(data['lms_logins']),
        int(data['assignment_score']),
        int(data['age']),
        int(data['semester']),
        1 if data['gender'] == 'Male' else 0,
        {'Computer Science':0,'Data Science':1,'Information Technology':2,'Software Engineering':3}.get(data['program'], 0),
        {'Low':0,'Medium':1,'High':2}.get(data['family_income'], 1),
        {'Rural':0,'Semi-Urban':1,'Urban':2}.get(data['location'], 1),
        {'High School':0,'Graduate':1,'Post Graduate':2}.get(data['parent_education'], 1),
    ]
    pred = model.predict([feat])[0]
    prob = model.predict_proba([feat])[0]
    risk_labels = {0: 'LOW', 1: 'MEDIUM', 2: 'HIGH'}
    result = {
        'predicted_risk':          risk_labels[pred],
        'risk_probability_low':    round(float(prob[0]) * 100, 1),
        'risk_probability_medium': round(float(prob[1]) * 100, 1),
        'risk_probability_high':   round(float(prob[2]) * 100, 1),
    }
    db['predictions'].insert_one({
        'input':          {k: str(v) for k, v in data.items()},
        'predicted_risk': result['predicted_risk'],
        'high':           result['risk_probability_high'],
        'medium':         result['risk_probability_medium'],
        'low':            result['risk_probability_low'],
        'timestamp':      datetime.datetime.now(),
    })
    hdfs_filename = f"{HDFS_OUT}/prediction_{datetime.datetime.now().strftime('%Y%m%d_%H%M%S_%f')}.json"
    hdfs_put_json({**data, **result, 'timestamp': str(datetime.datetime.now())}, hdfs_filename)
    if result['predicted_risk'] == 'HIGH':
        db['alerts'].insert_one({
            'type':     'HIGH_RISK_PREDICTION',
            'program':  data.get('program', 'Unknown'),
            'message':  f"High dropout risk detected — CGPA: {data.get('cgpa')}, Attendance: {data.get('attendance_percentage')}%",
            'severity': 'critical',
            'read':     False,
            'timestamp': datetime.datetime.now(),
        })
    elif result['predicted_risk'] == 'MEDIUM':
        db['alerts'].insert_one({
            'type':     'MEDIUM_RISK_PREDICTION',
            'program':  data.get('program', 'Unknown'),
            'message':  f"Medium dropout risk detected — requires monitoring.",
            'severity': 'warning',
            'read':     False,
            'timestamp': datetime.datetime.now(),
        })
    return jsonify(result)

@app.route('/api/at-risk', methods=['GET'])
@jwt_required()
def at_risk():
    df      = df_global
    high_df = df[df['dropout_risk'] == 'HIGH'].head(20)
    return jsonify({'at_risk_students': clean_records(high_df.to_dict('records'))})

@app.route('/api/alerts', methods=['GET'])
@jwt_required()
def get_alerts():
    claims = get_jwt()
    if claims.get('role') not in ['admin', 'teacher']:
        return jsonify({'error': 'Access denied'}), 403
    df  = df_global
    auto_alerts = []
    high_count   = int(len(df[df['dropout_risk'] == 'HIGH']))
    medium_count = int(len(df[df['dropout_risk'] == 'MEDIUM']))
    avg_att      = float(df['attendance_percentage'].mean())
    avg_cgpa     = float(df['cgpa'].mean())
    if high_count > 100:
        auto_alerts.append({
            'type':      'THRESHOLD_HIGH_RISK',
            'severity':  'critical',
            'message':   f"{high_count} students are at HIGH dropout risk — immediate intervention required.",
            'timestamp': str(datetime.datetime.now()),
            'read':      False,
        })
    if medium_count > 200:
        auto_alerts.append({
            'type':      'THRESHOLD_MEDIUM_RISK',
            'severity':  'warning',
            'message':   f"{medium_count} students are at MEDIUM risk — monitor closely.",
            'timestamp': str(datetime.datetime.now()),
            'read':      False,
        })
    if avg_att < 70:
        auto_alerts.append({
            'type':      'LOW_ATTENDANCE',
            'severity':  'warning',
            'message':   f"Platform average attendance is {avg_att:.1f}% — below recommended 75% threshold.",
            'timestamp': str(datetime.datetime.now()),
            'read':      False,
        })
    if avg_cgpa < 2.5:
        auto_alerts.append({
            'type':      'LOW_CGPA',
            'severity':  'warning',
            'message':   f"Platform average CGPA is {avg_cgpa:.2f} — below acceptable threshold of 2.5.",
            'timestamp': str(datetime.datetime.now()),
            'read':      False,
        })
    db_alerts = list(db['alerts'].find({}, {'_id': 0}).sort('timestamp', -1).limit(20))
    for a in db_alerts:
        if 'timestamp' in a:
            a['timestamp'] = str(a['timestamp'])
    all_alerts = auto_alerts + db_alerts
    unread     = sum(1 for a in all_alerts if not a.get('read', False))
    return jsonify({'alerts': all_alerts, 'unread': unread, 'total': len(all_alerts)})

@app.route('/api/alerts/mark-read', methods=['POST'])
@jwt_required()
def mark_alerts_read():
    db['alerts'].update_many({'read': False}, {'$set': {'read': True}})
    return jsonify({'message': 'All alerts marked as read'})

@app.route('/api/hdfs/status', methods=['GET'])
@jwt_required()
def hdfs_status():
    try:
        raw_ls       = hdfs_ls('/edupredict/raw')
        output_ls    = hdfs_ls('/edupredict/output')
        processed_ls = hdfs_ls('/edupredict/processed')
        raw_count    = hdfs_count('/edupredict/raw')
        out_count    = hdfs_count('/edupredict/output')
        proc_count   = hdfs_count('/edupredict/processed')
        raw_files    = [l for l in raw_ls.splitlines()       if l.strip() and not l.startswith('Found')]
        out_files    = [l for l in output_ls.splitlines()    if l.strip() and not l.startswith('Found')]
        proc_files   = [l for l in processed_ls.splitlines() if l.strip() and not l.startswith('Found')]
        return jsonify({
            'status':  'connected',
            'cluster': 'Hadoop 3.3.6 — localhost:9000',
            'folders': {
                'raw':       {'path': '/edupredict/raw',       'files': len(raw_files),  'details': raw_count},
                'output':    {'path': '/edupredict/output',    'files': len(out_files),  'details': out_count},
                'processed': {'path': '/edupredict/processed', 'files': len(proc_files), 'details': proc_count},
            },
            'raw_listing':       raw_ls,
            'output_listing':    output_ls,
            'processed_listing': processed_ls,
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/stats/predictions', methods=['GET'])
@jwt_required()
def prediction_stats():
    total = db['predictions'].count_documents({})
    high  = db['predictions'].count_documents({'predicted_risk': 'HIGH'})
    med   = db['predictions'].count_documents({'predicted_risk': 'MEDIUM'})
    low   = db['predictions'].count_documents({'predicted_risk': 'LOW'})
    return jsonify({'total_predictions': total, 'high': high, 'medium': med, 'low': low})

@app.route('/api/feedback', methods=['POST'])
def submit_feedback():
    data = request.json
    db['feedback'].insert_one({
        'name':      data.get('name'),
        'email':     data.get('email'),
        'issue':     data.get('issue'),
        'message':   data.get('message'),
        'timestamp': datetime.datetime.now()
    })
    return jsonify({'message': 'Feedback submitted successfully'})

@app.route('/api/feedback', methods=['GET'])
@jwt_required()
def get_feedback():
    feedbacks = list(db['feedback'].find({}, {'_id': 0}))
    return jsonify({'feedbacks': feedbacks})

if __name__ == '__main__':
    print("=" * 50)
    print("  EduPredict Backend — Running")
    print("  URL      : http://localhost:5000")
    print("  MongoDB  : Connected")
    print("  HDFS     : hadoop://localhost:9000")
    print("  Raw Data : /edupredict/raw/students.csv")
    print("  Output   : /edupredict/output/")
    print("  Processed: /edupredict/processed/")
    print("=" * 50)
    app.run(debug=True, host='0.0.0.0', port=5000)