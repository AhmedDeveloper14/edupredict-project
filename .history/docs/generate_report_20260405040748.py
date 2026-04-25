from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE
import os

doc = Document()

def set_margins(doc):
    from docx.oxml.ns import qn
    from docx.oxml import OxmlElement
    for section in doc.sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1.2)
        section.right_margin = Inches(1.2)

def heading(doc, text, level=1):
    p = doc.add_heading(text, level=level)
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = p.runs[0]
    if level == 1:
        run.font.size = Pt(16)
        run.font.color.rgb = RGBColor(0x1F, 0x4E, 0x79)
    elif level == 2:
        run.font.size = Pt(13)
        run.font.color.rgb = RGBColor(0x2E, 0x75, 0xB6)
    elif level == 3:
        run.font.size = Pt(11)
        run.font.color.rgb = RGBColor(0x40, 0x40, 0x40)
    return p

def para(doc, text, bold=False, size=11, align=WD_ALIGN_PARAGRAPH.JUSTIFY):
    p = doc.add_paragraph()
    p.alignment = align
    run = p.add_run(text)
    run.font.size = Pt(size)
    run.bold = bold
    return p

def add_image(doc, path, caption, width=5.5):
    if os.path.exists(path):
        doc.add_picture(path, width=Inches(width))
        last = doc.paragraphs[-1]
        last.alignment = WD_ALIGN_PARAGRAPH.CENTER
        c = doc.add_paragraph(caption)
        c.alignment = WD_ALIGN_PARAGRAPH.CENTER
        c.runs[0].font.size = Pt(9)
        c.runs[0].italic = True
    else:
        para(doc, f"[Chart not found: {path}]")

def add_table(doc, headers, rows):
    table = doc.add_table(rows=1+len(rows), cols=len(headers))
    table.style = 'Table Grid'
    hdr = table.rows[0].cells
    for i, h in enumerate(headers):
        hdr[i].text = h
        hdr[i].paragraphs[0].runs[0].bold = True
        hdr[i].paragraphs[0].runs[0].font.size = Pt(10)
    for row_data in rows:
        row = table.add_row().cells
        for i, val in enumerate(row_data):
            row[i].text = val
            row[i].paragraphs[0].runs[0].font.size = Pt(10)
    doc.add_paragraph()

set_margins(doc)

title = doc.add_paragraph()
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = title.add_run("EduPredict")
run.font.size = Pt(28)
run.font.bold = True
run.font.color.rgb = RGBColor(0x1F, 0x4E, 0x79)

sub = doc.add_paragraph()
sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
run2 = sub.add_run("Big Data Analytics Platform for Student Dropout Prediction")
run2.font.size = Pt(14)
run2.font.color.rgb = RGBColor(0x2E, 0x75, 0xB6)

doc.add_paragraph()
info = doc.add_paragraph()
info.alignment = WD_ALIGN_PARAGRAPH.CENTER
info.add_run("Semester 6 — eProject Report\n").font.size = Pt(11)
info.add_run("Aptech Computer Education\n").font.size = Pt(11)
info.add_run("Submission Date: April 24, 2026").font.size = Pt(11)

doc.add_paragraph()
team = doc.add_paragraph()
team.alignment = WD_ALIGN_PARAGRAPH.CENTER
team.add_run("Team Members:\n").bold = True
team.add_run("Muhammad Ahmed Ali | Mohsin | Ahmed Raza Siddiqui | Haseeb Ur Rehman | Sufiyan").font.size = Pt(11)

doc.add_page_break()

heading(doc, "Acknowledgements", 1)
para(doc, "We would like to express our sincere gratitude to Aptech Computer Education for providing us the opportunity to work on this eProject. We are thankful to our mentors and instructors whose constant guidance and support made this project possible.")
para(doc, "Special thanks to our families for their continuous encouragement throughout this project. This project has been an invaluable learning experience that has deepened our understanding of Big Data technologies, Machine Learning, and Full-Stack Development.")
para(doc, "We also acknowledge the open-source community for providing excellent tools and frameworks including Apache Hadoop, Python, React.js, MongoDB, and scikit-learn that were instrumental in building EduPredict.")

doc.add_page_break()

heading(doc, "eProject Synopsis", 1)
heading(doc, "Project Title", 2)
para(doc, "EduPredict — Big Data Analytics Platform for Student Dropout Prediction")

heading(doc, "Problem Statement", 2)
para(doc, "Educational institutions face a critical challenge in identifying students who are at risk of dropping out before it is too late to intervene. Traditional methods of tracking student performance are manual, slow, and unable to process large volumes of academic data in real time. Without early identification, institutions lose students who could have been helped with timely intervention.")

heading(doc, "Proposed Solution", 2)
para(doc, "EduPredict is a comprehensive Big Data Analytics Platform that leverages Apache Hadoop for distributed data storage, Python Machine Learning for predictive modeling, and a modern React.js dashboard for real-time visualization. The system automatically analyzes student data including CGPA, attendance, backlogs, LMS activity, and socioeconomic factors to predict dropout risk with 99.8% accuracy.")

heading(doc, "Project Objectives", 2)
objectives = [
    "To build a scalable Big Data pipeline using Apache Hadoop and HDFS for processing large student datasets.",
    "To develop a Machine Learning model using Random Forest algorithm to predict student dropout risk.",
    "To create a real-time analytics dashboard for administrators and teachers to monitor student performance.",
    "To implement role-based access control for Admin, Teacher, Student, and Analyst users.",
    "To store and manage student data using MongoDB for flexible and efficient data retrieval.",
    "To provide actionable recommendations for at-risk students to enable timely intervention.",
]
for obj in objectives:
    p = doc.add_paragraph(style='List Bullet')
    p.add_run(obj).font.size = Pt(11)

heading(doc, "Scope of the Project", 2)
para(doc, "EduPredict covers the complete lifecycle of student data analytics — from raw data ingestion into HDFS to machine learning predictions and real-time dashboard visualization. The system handles 5,000+ student records and is designed to scale to institutional level. The platform includes data generation, ML model training, REST API backend, and an interactive frontend dashboard.")

heading(doc, "Technologies Used", 2)
add_table(doc,
    ["Technology", "Purpose", "Version"],
    [
        ["Apache Hadoop", "Distributed file system (HDFS)", "3.x"],
        ["Python", "Backend, ML, Data Processing", "3.13"],
        ["Flask", "REST API Framework", "3.1.3"],
        ["React.js", "Frontend Dashboard", "18.x"],
        ["MongoDB", "NoSQL Database", "7.0"],
        ["scikit-learn", "Machine Learning", "Latest"],
        ["Random Forest", "Dropout Prediction Algorithm", "100 Trees"],
        ["Recharts", "Data Visualization", "Latest"],
        ["JWT", "Authentication & Authorization", "Latest"],
        ["Jupyter Notebook", "Data Analysis & Visualization", "2.17"],
    ]
)

doc.add_page_break()

heading(doc, "eProject Analysis", 1)

heading(doc, "Requirements Analysis", 2)
heading(doc, "Functional Requirements", 3)
func_reqs = [
    "The system shall allow users to login with role-based credentials (Admin, Teacher, Student, Analyst).",
    "The system shall display a real-time dashboard with student risk statistics and charts.",
    "The system shall list all students with filtering by risk level and program.",
    "The system shall predict dropout risk for any student using ML model.",
    "The system shall store all student data in MongoDB and HDFS.",
    "The system shall display probability breakdown for each risk prediction.",
    "The system shall provide intervention recommendations for high-risk students.",
    "The system shall allow feedback submission by any user.",
]
for r in func_reqs:
    p = doc.add_paragraph(style='List Bullet')
    p.add_run(r).font.size = Pt(11)

heading(doc, "Non-Functional Requirements", 3)
non_func = [
    "Performance: System shall respond to API calls within 2 seconds.",
    "Scalability: HDFS architecture supports horizontal scaling.",
    "Security: JWT token-based authentication with 8-hour expiry.",
    "Accuracy: ML model shall maintain minimum 95% prediction accuracy.",
    "Usability: Dashboard shall be accessible via modern web browsers.",
    "Reliability: MongoDB provides persistent storage with data integrity.",
]
for r in non_func:
    p = doc.add_paragraph(style='List Bullet')
    p.add_run(r).font.size = Pt(11)

heading(doc, "Feasibility Study", 2)
heading(doc, "Technical Feasibility", 3)
para(doc, "The project utilizes well-established open-source technologies. Apache Hadoop provides proven distributed computing capabilities. Python with scikit-learn offers robust machine learning tools. React.js ensures a modern, responsive user interface. All technologies are freely available and well-documented, making the project technically feasible.")

heading(doc, "Economic Feasibility", 3)
para(doc, "All technologies used in EduPredict are open-source and free of cost. The system runs on standard computer hardware with no special infrastructure requirements. Development cost is limited to developer time, making this solution economically viable for educational institutions of any size.")

heading(doc, "Operational Feasibility", 3)
para(doc, "The system features an intuitive web-based interface requiring no special training. Role-based access ensures users only see relevant information. The dashboard provides clear visual indicators making it easy for non-technical users such as teachers and administrators to use effectively.")

doc.add_page_break()

heading(doc, "eProject Design", 1)

heading(doc, "System Architecture", 2)
para(doc, "EduPredict follows a three-tier architecture consisting of the Presentation Layer (React.js frontend), Business Logic Layer (Flask REST API + ML Model), and Data Layer (MongoDB + HDFS). This separation ensures scalability, maintainability, and clear separation of concerns.")

add_table(doc,
    ["Layer", "Component", "Technology"],
    [
        ["Presentation Layer", "Web Dashboard", "React.js + Recharts"],
        ["Authentication", "JWT Token Auth", "Flask-JWT-Extended"],
        ["Business Logic", "REST API", "Python Flask"],
        ["ML Engine", "Dropout Predictor", "Random Forest (scikit-learn)"],
        ["Primary Database", "Student Records", "MongoDB"],
        ["Big Data Storage", "Raw Data Files", "Apache Hadoop HDFS"],
    ]
)

heading(doc, "Data Flow Diagram — Level 0 (Context Diagram)", 2)
para(doc, "The Level 0 DFD shows the overall system as a single process interacting with external entities:")
dfd0 = [
    ["External Entity", "Interaction", "Direction"],
    ["Admin User", "Login, View Dashboard, Manage System", "Bidirectional"],
    ["Teacher User", "Login, View Students, Get Predictions", "Bidirectional"],
    ["Student User", "Login, View Overview", "Bidirectional"],
    ["Analyst User", "Login, Run Predictions, View Analytics", "Bidirectional"],
    ["HDFS Storage", "Raw CSV Data Storage and Retrieval", "Bidirectional"],
    ["MongoDB", "Student Records, Predictions, Feedback", "Bidirectional"],
]
add_table(doc, dfd0[0], dfd0[1:])

heading(doc, "Data Flow Diagram — Level 1", 2)
para(doc, "The Level 1 DFD decomposes the system into main processes:")
processes = [
    ["Process", "Input", "Output", "Data Store"],
    ["1.0 Authentication", "Username + Password", "JWT Token + Role", "Users (Memory)"],
    ["2.0 Dashboard Analytics", "JWT Token", "Statistics + Charts Data", "MongoDB + CSV"],
    ["3.0 Student Management", "Filters + JWT Token", "Student Records List", "MongoDB"],
    ["4.0 Risk Prediction", "Student Features + JWT", "Risk Level + Probability", "MongoDB (Predictions)"],
    ["5.0 HDFS Pipeline", "CSV File", "Stored Raw Data", "HDFS /edupredict/raw"],
    ["6.0 Feedback Management", "Feedback Form Data", "Confirmation", "MongoDB (Feedback)"],
]
add_table(doc, processes[0], processes[1:])

heading(doc, "Flowchart — Student Login Process", 2)
steps = [
    "START",
    "User opens EduPredict in browser",
    "Enter Username and Password",
    "Click Sign In button",
    "System validates credentials",
    "Decision: Valid credentials?",
    "YES → Generate JWT Token → Store in localStorage → Redirect to Dashboard",
    "NO → Display error message → Return to login form",
    "User selects navigation (Dashboard / Students / Predict Risk)",
    "System checks JWT token validity",
    "Decision: Token valid?",
    "YES → Load requested page with role-based data",
    "NO → Redirect to Login page",
    "END",
]
for i, step in enumerate(steps):
    p = doc.add_paragraph()
    if step in ["START", "END"]:
        run = p.add_run(f"{'▶' if step=='START' else '⏹'} {step}")
        run.bold = True
        run.font.color.rgb = RGBColor(0x1F, 0x4E, 0x79)
    elif step.startswith("Decision"):
        run = p.add_run(f"◆ {step}")
        run.bold = True
        run.font.color.rgb = RGBColor(0x2E, 0x75, 0xB6)
    elif step.startswith("YES") or step.startswith("NO"):
        run = p.add_run(f"    └─ {step}")
        run.font.color.rgb = RGBColor(0x40, 0x80, 0x40) if step.startswith("YES") else RGBColor(0xC0, 0x40, 0x40)
    else:
        run = p.add_run(f"  ↓  {step}")
    run.font.size = Pt(10)

heading(doc, "Flowchart — ML Prediction Process", 2)
ml_steps = [
    "START",
    "User navigates to Predict Risk page",
    "Enter student academic details (CGPA, Attendance, Backlogs, etc.)",
    "Enter student profile (Gender, Program, Income, Location)",
    "Click Run Prediction button",
    "Frontend sends POST request to /api/predict with JWT token",
    "Backend validates JWT token",
    "Decision: Token valid?",
    "YES → Extract 12 features from input data",
    "NO → Return 401 Unauthorized error",
    "Load trained Random Forest model from dropout_model.pkl",
    "Model predicts risk class (LOW=0, MEDIUM=1, HIGH=2)",
    "Model calculates probability percentages for each class",
    "Save prediction record to MongoDB with timestamp",
    "Return prediction result to frontend",
    "Frontend displays: Risk Level + Probability Bars + Recommendation",
    "END",
]
for step in ml_steps:
    p = doc.add_paragraph()
    if step in ["START", "END"]:
        run = p.add_run(f"{'▶' if step=='START' else '⏹'} {step}")
        run.bold = True
        run.font.color.rgb = RGBColor(0x1F, 0x4E, 0x79)
    elif step.startswith("Decision"):
        run = p.add_run(f"◆ {step}")
        run.bold = True
        run.font.color.rgb = RGBColor(0x2E, 0x75, 0xB6)
    elif step.startswith("YES") or step.startswith("NO"):
        run = p.add_run(f"    └─ {step}")
        run.font.color.rgb = RGBColor(0x40, 0x80, 0x40) if step.startswith("YES") else RGBColor(0xC0, 0x40, 0x40)
    else:
        run = p.add_run(f"  ↓  {step}")
    run.font.size = Pt(10)

heading(doc, "Database Design", 2)
heading(doc, "MongoDB Collections", 3)

heading(doc, "Collection: students", 3)
add_table(doc,
    ["Field", "Type", "Description", "Example"],
    [
        ["student_id", "String", "Unique student identifier", "STU00001"],
        ["name", "String", "Student full name", "Student_1"],
        ["age", "Integer", "Student age", "21"],
        ["gender", "String", "Male / Female", "Male"],
        ["program", "String", "Enrolled program", "Computer Science"],
        ["semester", "Integer", "Current semester (1-8)", "3"],
        ["cgpa", "Float", "Cumulative GPA (0-4)", "3.25"],
        ["attendance_percentage", "Integer", "Attendance % (0-100)", "78"],
        ["previous_backlogs", "Integer", "Number of failed subjects", "2"],
        ["lms_logins", "Integer", "Learning portal login count", "85"],
        ["assignment_score", "Integer", "Average assignment score", "72"],
        ["family_income", "String", "Low / Medium / High", "Medium"],
        ["parent_education", "String", "Education level of parent", "Graduate"],
        ["location", "String", "Urban / Semi-Urban / Rural", "Urban"],
        ["dropout_risk", "String", "HIGH / MEDIUM / LOW", "MEDIUM"],
    ]
)

heading(doc, "Collection: predictions", 3)
add_table(doc,
    ["Field", "Type", "Description"],
    [
        ["input", "Object", "All 12 input features from user"],
        ["predicted_risk", "String", "HIGH / MEDIUM / LOW"],
        ["high", "Float", "Probability % for HIGH risk"],
        ["medium", "Float", "Probability % for MEDIUM risk"],
        ["low", "Float", "Probability % for LOW risk"],
        ["timestamp", "DateTime", "Date and time of prediction"],
    ]
)

heading(doc, "Collection: feedback", 3)
add_table(doc,
    ["Field", "Type", "Description"],
    [
        ["name", "String", "Submitter name"],
        ["email", "String", "Submitter email"],
        ["issue", "String", "Issue category"],
        ["message", "String", "Feedback message"],
        ["timestamp", "DateTime", "Submission timestamp"],
    ]
)

heading(doc, "HDFS Directory Structure", 3)
add_table(doc,
    ["HDFS Path", "Contents", "Size"],
    [
        ["/edupredict/raw/", "students.csv — raw student data", "~494 KB"],
        ["/edupredict/processed/", "Processed and cleaned data files", "Reserved"],
        ["/edupredict/output/", "ML model output and results", "Reserved"],
    ]
)

doc.add_page_break()

heading(doc, "Screenshots", 1)
para(doc, "The following screenshots demonstrate the working application:")

heading(doc, "Login Page", 2)
para(doc, "The login page provides secure access with role-based credentials and quick demo account buttons.")

heading(doc, "Admin Dashboard", 2)
para(doc, "The admin dashboard displays real-time statistics including total students, risk distribution pie chart, program-wise bar chart, and gender distribution.")

heading(doc, "Data Analysis Charts — Jupyter Notebook", 2)
charts = [
    (r'C:\edupredict\docs\chart1_overview.png', "Figure 1: Student Overview — Risk Distribution, CGPA and Attendance"),
    (r'C:\edupredict\docs\chart2_demographics.png', "Figure 2: Demographic Analysis — Risk by Program, Gender and Income"),
    (r'C:\edupredict\docs\chart3_ml_model.png', "Figure 3: ML Model — Confusion Matrix and Feature Importance"),
    (r'C:\edupredict\docs\chart4_correlation.png', "Figure 4: Feature Correlation Heatmap and CGPA vs Attendance Scatter Plot"),
]
for path, caption in charts:
    add_image(doc, path, caption)
    doc.add_paragraph()

heading(doc, "Students Table", 2)
para(doc, "The students page shows all 5,000 students with search, filter by risk level and program, pagination, and clickable rows for detailed student profile with ML prediction probabilities.")

heading(doc, "Predict Risk Page", 2)
para(doc, "The prediction page allows teachers and analysts to input any student's details and receive an instant ML-powered dropout risk assessment with probability breakdown and intervention recommendation.")

doc.add_page_break()

heading(doc, "Source Code", 1)
para(doc, "The complete source code is organized in the following structure:")

code_structure = """
C:/edupredict/
├── backend/
│   ├── app.py                  — Main Flask API (all endpoints)
│   ├── ml/
│   │   └── dropout_model.py    — ML model training script
│   └── import_to_mongo.py      — MongoDB data import script
├── data/
│   ├── data_generator.py       — Student data generation (5000 records)
│   └── students.csv            — Generated dataset
├── docs/
│   ├── generate_report.py      — This report generator
│   ├── EduPredict_Analysis.ipynb — Jupyter data analysis notebook
│   └── chart1-4.png            — Analysis charts
├── frontend/
│   └── src/
│       ├── App.js              — Main app + sidebar navigation
│       ├── Login.js            — Authentication page
│       ├── Dashboard.js        — Analytics dashboard
│       ├── Students.js         — Student management + detail modal
│       └── Predict.js          — ML prediction interface
└── models/
    └── dropout_model.pkl       — Trained Random Forest model
"""
p = doc.add_paragraph()
run = p.add_run(code_structure)
run.font.name = 'Courier New'
run.font.size = Pt(9)

doc.add_page_break()

heading(doc, "User Guide", 1)
para(doc, "This guide explains how to use the EduPredict platform step by step.")

heading(doc, "System Requirements", 2)
add_table(doc,
    ["Requirement", "Specification"],
    [
        ["Operating System", "Windows 10/11"],
        ["Browser", "Google Chrome / Microsoft Edge (latest)"],
        ["Internet", "Not required (runs locally)"],
        ["RAM", "Minimum 4GB recommended 8GB"],
        ["Storage", "Minimum 5GB free space"],
    ]
)

heading(doc, "How to Start the System", 2)
startup_steps = [
    "Open Command Prompt as Administrator",
    "Start Hadoop services: cd C:\\hadoop\\sbin then run start-dfs.cmd and start-yarn.cmd",
    "Verify Hadoop is running: type jps — should show NameNode, DataNode, ResourceManager, NodeManager",
    "Start MongoDB service: net start MongoDB",
    "Start Flask backend: python C:\\edupredict\\backend\\app.py",
    "Open new terminal and start React frontend: cd C:\\edupredict\\frontend then npm start",
    "Open browser and go to: http://localhost:3000",
]
for i, step in enumerate(startup_steps, 1):
    p = doc.add_paragraph(style='List Number')
    p.add_run(step).font.size = Pt(11)

heading(doc, "How to Login", 2)
add_table(doc,
    ["Role", "Username", "Password", "Access Level"],
    [
        ["Administrator", "admin", "admin123", "Full access — all features"],
        ["Teacher", "teacher", "teacher123", "Dashboard + Students + Predict"],
        ["Student", "student", "student123", "Limited overview only"],
        ["Analyst", "analyst", "analyst123", "Dashboard + Predict"],
    ]
)

heading(doc, "How to Use Dashboard", 2)
dash_steps = [
    "After login, Dashboard opens automatically showing real-time statistics.",
    "View Total Students, High Risk count, Medium Risk count, Low Risk count.",
    "Risk Distribution pie chart shows percentage breakdown visually.",
    "Students by Program bar chart shows enrollment across 4 programs.",
    "Scroll down to see High Risk Students table with immediate attention list.",
    "Click 'View All Students' button to go to full student management page.",
]
for step in dash_steps:
    p = doc.add_paragraph(style='List Bullet')
    p.add_run(step).font.size = Pt(11)

heading(doc, "How to View Students", 2)
student_steps = [
    "Click 'Students' in the left sidebar navigation.",
    "All 5,000 students are displayed in a paginated table.",
    "Use the search box to find a specific student by ID (e.g., STU00001).",
    "Use 'All Risk Levels' dropdown to filter by HIGH, MEDIUM, or LOW risk.",
    "Use 'All Programs' dropdown to filter by specific program.",
    "Click 'Reset' to clear all filters.",
    "Click any student row to open detailed profile popup.",
    "Popup shows all student details plus ML prediction with probability bars.",
    "Use Next/Prev buttons to navigate between pages.",
]
for step in student_steps:
    p = doc.add_paragraph(style='List Number')
    p.add_run(step).font.size = Pt(11)

heading(doc, "How to Predict Dropout Risk", 2)
predict_steps = [
    "Click 'Predict Risk' in the left sidebar navigation.",
    "Fill Academic Details: Enter CGPA (0-4), Attendance %, Backlogs, LMS Logins, Assignment Score, Age, Semester.",
    "Fill Student Profile: Select Gender, Program, Family Income, Location, Parent Education.",
    "Click the blue 'Run Prediction' button.",
    "Result appears instantly showing: Risk Level (HIGH/MEDIUM/LOW), Probability percentages, Recommendation message.",
    "Click 'Reset' button to clear form and start a new prediction.",
]
for step in predict_steps:
    p = doc.add_paragraph(style='List Number')
    p.add_run(step).font.size = Pt(11)

doc.add_page_break()

heading(doc, "Developer's Guide", 1)
para(doc, "This guide provides technical details for developers who need to understand, maintain, or extend the EduPredict system.")

heading(doc, "Module Descriptions", 2)

heading(doc, "Module 1: Data Generator (data_generator.py)", 3)
para(doc, "Generates 5,000 synthetic student records with realistic distributions. Uses numpy random with seed 42 for reproducibility. Applies rule-based dropout risk labeling: HIGH if attendance < 60% OR CGPA < 2.0 OR backlogs > 3, MEDIUM if attendance < 75% OR CGPA < 2.8, LOW otherwise. Outputs CSV to C:/edupredict/data/students.csv.")

heading(doc, "Module 2: ML Model (dropout_model.py)", 3)
para(doc, "Trains Random Forest Classifier with 100 trees, max_depth=10. Uses 12 features: cgpa, attendance_percentage, previous_backlogs, lms_logins, assignment_score, age, semester, gender_enc, program_enc, income_enc, location_enc, parent_edu_enc. Achieves 99.8% accuracy. Saves model as dropout_model.pkl using joblib.")

heading(doc, "Module 3: Flask API (app.py)", 3)
para(doc, "RESTful API with JWT authentication. Loads ML model and CSV at startup. Connects to MongoDB for predictions and feedback storage. All protected routes require Bearer token in Authorization header.")

heading(doc, "Module 4: React Frontend", 3)
para(doc, "Single Page Application with React Router. Uses localStorage for JWT token persistence. Recharts library for interactive charts. Role-based navigation — student sees limited menu. Fetch API for all backend communication.")

heading(doc, "API Endpoints Reference", 2)
add_table(doc,
    ["Method", "Endpoint", "Auth Required", "Description"],
    [
        ["POST", "/api/auth/login", "No", "Authenticate user, returns JWT token"],
        ["GET", "/api/dashboard", "Yes", "Returns dashboard statistics"],
        ["GET", "/api/students", "Yes", "List students with optional filters"],
        ["GET", "/api/students/<id>", "Yes", "Get single student with ML prediction"],
        ["POST", "/api/predict", "Yes", "Run ML prediction on input data"],
        ["GET", "/api/at-risk", "Yes", "Get top 20 high risk students"],
        ["GET", "/api/hdfs/status", "Yes", "Check HDFS connection status"],
        ["POST", "/api/feedback", "No", "Submit user feedback"],
        ["GET", "/api/feedback", "Yes", "Retrieve all feedback (admin)"],
        ["GET", "/api/stats/predictions", "Yes", "MongoDB prediction statistics"],
    ]
)

heading(doc, "Setup Instructions for Developers", 2)
dev_steps = [
    "Install Java JDK 8+ and set JAVA_HOME environment variable.",
    "Download and configure Apache Hadoop 3.x with core-site.xml and hdfs-site.xml.",
    "Install Python 3.13 and pip packages: flask flask-jwt-extended flask-cors pymongo pandas numpy scikit-learn joblib kafka-python bcrypt python-docx matplotlib seaborn jupyter.",
    "Install Node.js v22+ and create React app in frontend folder.",
    "Install npm packages: axios react-router-dom recharts.",
    "Install and start MongoDB 7.0 service.",
    "Run data_generator.py to create student dataset.",
    "Run dropout_model.py to train and save ML model.",
    "Run import_to_mongo.py to load data into MongoDB.",
    "Upload data to HDFS: hdfs dfs -put students.csv /edupredict/raw/",
    "Start backend: python app.py",
    "Start frontend: npm start",
]
for i, step in enumerate(dev_steps, 1):
    p = doc.add_paragraph(style='List Number')
    p.add_run(step).font.size = Pt(11)

heading(doc, "ML Model Technical Details", 2)
add_table(doc,
    ["Parameter", "Value", "Reason"],
    [
        ["Algorithm", "Random Forest", "Handles non-linear data, resistant to overfitting"],
        ["n_estimators", "100 trees", "Balance between accuracy and speed"],
        ["max_depth", "10", "Prevents overfitting on training data"],
        ["test_size", "0.2 (20%)", "Standard 80/20 train-test split"],
        ["random_state", "42", "Reproducibility of results"],
        ["Training Accuracy", "99.8%", "Validated on 1000 test samples"],
        ["Top Feature", "Previous Backlogs (42.8%)", "Strongest predictor of dropout"],
        ["2nd Feature", "Attendance % (30.7%)", "Second strongest predictor"],
        ["3rd Feature", "CGPA (19.3%)", "Third strongest predictor"],
    ]
)

output_path = r'C:\edupredict\docs\EduPredict_eProject_Report.docx'
doc.save(output_path)
print("=" * 50)
print("  eProject Report Generated Successfully!")
print(f"  Saved to: {output_path}")
print("=" * 50)