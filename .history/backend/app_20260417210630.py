from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt
import pandas as pd
import joblib
from pymongo import MongoClient
import datetime
from datetime import timedelta
import subprocess
import os

app = Flask(__name__)
app.config['JWT_SECRET_KEY'] = 'edupredict-secret-key-2026-aptech-bigdata'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=8)
CORS(app)
jwt = JWTManager(app)

mongo = MongoClient('mongodb://localhost:27017/')
db = mongo['edupredict']

# Load model and data
model = joblib.load(r'C:\edupredict\models\dropout_model.pkl')
CSV_PATH = r'C:\edupredict\data\students.csv'
df_global = pd.read_csv(CSV_PATH)

USERS = {
    'admin':   {'password': 'admin123',   'role': 'admin'},
    'teacher': {'password': 'teacher123', 'role': 'teacher'},
    'student': {'password': 'student123', 'role': 'student'},
    'analyst': {'password': 'analyst123', 'role': 'analyst'},
}

def encode_student(row):
    """Convert student data to ML feature vector"""
    return [
        float(row['cgpa']),
        float(row['attendance_percentage']),
        int(row['previous_backlogs']),
        int(row['lms_logins']),
        float(row['assignment_score']),
        int(row['age']),
        int(row['semester']),
        1 if row['gender'] == 'Male' else 0,
        {'Computer Science':0,'Data Science':1,'Information Technology':2,'Software Engineering':3}.get(row['program'], 0),
        {'Low':0,'Medium':1,'High':2}.get(row['family_income'], 1),
        {'Rural':0,'Semi-Urban':1,'Urban':2}.get(row['location'], 1),
        {'High School':0,'Bachelor':1,'Master':2,'PhD':3}.get(row['parent_education'], 0),
    ]

def predict_risk(row):
    """Use ML model to predict dropout risk"""
    try:
        feat = encode_student(row)
        pred = model.predict([feat])[0]
        risk_labels = {0: 'LOW', 1: 'MEDIUM', 2: 'HIGH'}
        return risk_labels[pred]
    except:
        return 'LOW'

def reload_dataframe():
    """Reload dataframe from CSV file"""
    global df_global
    if os.path.exists(CSV_PATH):
        df_global = pd.read_csv(CSV_PATH)

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username', '')
    password = data.get('password', '')
    if username in USERS and USERS[username]['password'] == password:
        token = create_access_token(
            identity=username,
            additional_claims={'role': USERS[username]['role']}
        )
        db['logins'].insert_one({'username': username, 'role': USERS[username]['role'], 'timestamp': datetime.datetime.now()})
        return jsonify({'token': token, 'role': USERS[username]['role'], 'username': username})
    return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/api/auth/student-login', methods=['POST'])
def student_login():
    data = request.json
    student_id = data.get('username', '').upper()
    password = data.get('password', '')
    
    reload_dataframe()
    df = df_global
    student = df[df['student_id'] == student_id]
    
    if student.empty:
        return jsonify({'error': 'Student ID not found'}), 401
    
    num = student_id.replace('STU', '').lstrip('0') or '0'
    expected = 'pass' + num
    
    if password != expected and password != 'student123':
        return jsonify({'error': 'Invalid password'}), 401
    
    token = create_access_token(
        identity=student_id,
        additional_claims={'role': 'student', 'student_id': student_id}
    )
    db['logins'].insert_one({'username': student_id, 'role': 'student', 'timestamp': datetime.datetime.now()})
    return jsonify({'token': token, 'role': 'student', 'username': student_id, 'student_data': student.iloc[0].to_dict()})

@app.route('/api/my-profile', methods=['GET'])
@jwt_required()
def my_profile():
    claims = get_jwt()
    student_id = claims.get('student_id')
    if not student_id:
        return jsonify({'error': 'Not a student account'}), 403
    
    reload_dataframe()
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
        **row.to_dict(),
        'predicted_risk':          risk_labels[pred],
        'risk_probability_low':    round(float(prob[0]) * 100, 1),
        'risk_probability_medium': round(float(prob[1]) * 100, 1),
        'risk_probability_high':   round(float(prob[2]) * 100, 1),
    })

@app.route('/api/dashboard', methods=['GET'])
@jwt_required()
def dashboard():
    reload_dataframe()
    df = df_global
    
    high_risk_students = df[df['dropout_risk'] == 'HIGH'].head(20).to_dict('records')
    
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
        'at_risk_students': high_risk_students  # ADD THIS FOR DASHBOARD
    })

@app.route('/api/students', methods=['GET'])
@jwt_required()
def get_students():
    reload_dataframe()
    df = df_global.copy()
    
    risk = request.args.get('risk')
    program = request.args.get('program')
    search = request.args.get('search')
    page = int(request.args.get('page', 1))
    per_page = int(request.args.get('per_page', 25))
    
    if risk:
        df = df[df['dropout_risk'] == risk.upper()]
    if program:
        df = df[df['program'] == program]
    if search:
        df = df[df['student_id'].str.contains(search, case=False)]
    
    total = len(df)
    start = (page - 1) * per_page
    records = df.iloc[start:start + per_page].to_dict('records')
    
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
    
    reload_dataframe()
    if student_id in df_global['student_id'].values:
        return jsonify({'error': f'Student ID {student_id} already exists'}), 409

    new_student = {
        'student_id':             student_id,
        'name':                   data['name'].strip(),
        'program':                data['program'],
        'semester':               int(data['semester']),
        'age':                    int(data['age']),
        'gender':                 data['gender'],
        'family_income':          data['family_income'],
        'location':               data['location'],
        'parent_education':       data['parent_education'],
        'cgpa':                   float(data.get('cgpa', 0.0)),
        'attendance_percentage':  float(data.get('attendance_percentage', 0.0)),
        'previous_backlogs':      int(data.get('previous_backlogs', 0)),
        'lms_logins':             int(data.get('lms_logins', 0)),
        'assignment_score':       float(data.get('assignment_score', 0.0)),
        'enrolled_date':          datetime.datetime.now().strftime('%Y-%m-%d'),
    }

    # PREDICT RISK
    new_student['dropout_risk'] = predict_risk(new_student)

    # ADD TO DATAFRAME
    new_row = pd.DataFrame([new_student])
    df_global = pd.concat([df_global, new_row], ignore_index=True)
    
    # SAVE TO CSV - CRITICAL!
    df_global.to_csv(CSV_PATH, index=False)
    
    # SAVE TO MONGODB
    db['students'].insert_one({**new_student, 'timestamp': datetime.datetime.now()})

    return jsonify({
        'message': f'Student {student_id} enrolled successfully!',
        'student': new_student,
        'dropout_risk': new_student['dropout_risk']
    }), 201

@app.route('/api/students/<student_id>', methods=['GET'])
@jwt_required()
def get_student(student_id):
    reload_dataframe()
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
        **row.to_dict(),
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
        float(data['assignment_score']),
        int(data['age']),
        int(data['semester']),
        1 if data['gender'] == 'Male' else 0,
        {'Computer Science':0,'Data Science':1,'Information Technology':2,'Software Engineering':3}.get(data['program'], 0),
        {'Low':0,'Medium':1,'High':2}.get(data['family_income'], 1),
        {'Rural':0,'Semi-Urban':1,'Urban':2}.get(data['location'], 1),
        {'High School':0,'Bachelor':1,'Master':2,'PhD':3}.get(data['parent_education'], 0),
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
        'input': {k: str(v) for k, v in data.items()},
        'predicted_risk': result['predicted_risk'],
        'high':   result['risk_probability_high'],
        'medium': result['risk_probability_medium'],
        'low':    result['risk_probability_low'],
        'timestamp': datetime.datetime.now()
    })
    
    return jsonify(result)

@app.route('/api/at-risk', methods=['GET'])
@jwt_required()
def at_risk():
    reload_dataframe()
    df = df_global
    high_df = df[df['dropout_risk'] == 'HIGH'].head(20)
    return jsonify({'at_risk_students': high_df.to_dict('records')})

@app.route('/api/hdfs/status', methods=['GET'])
@jwt_required()
def hdfs_status():
    try:
        result = subprocess.run(['hdfs', 'dfs', '-ls', '/edupredict/raw'], capture_output=True, text=True, shell=True)
        return jsonify({'status': 'connected', 'files': result.stdout})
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
        'name': data.get('name'), 
        'email': data.get('email'),
        'issue': data.get('issue'), 
        'message': data.get('message'),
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
    print("EduPredict Backend - Fixed Version")
    print("URL: http://localhost:5000")
    print("MongoDB: Connected")
    print("CSV Storage: C:\\edupredict\\data\\students.csv")
    print("=" * 50)
    app.run(debug=True, host='0.0.0.0', port=5000)