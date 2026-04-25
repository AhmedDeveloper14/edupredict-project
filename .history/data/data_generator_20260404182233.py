import pandas as pd
import numpy as np
import random
import os

random.seed(42)
np.random.seed(42)

NUM_STUDENTS = 5000

programs = ['Computer Science', 'Data Science', 'Information Technology', 'Software Engineering']
genders = ['Male', 'Female']
income_levels = ['Low', 'Medium', 'High']
locations = ['Urban', 'Semi-Urban', 'Rural']
parent_edu = ['High School', 'Graduate', 'Post Graduate']

students = []

for i in range(1, NUM_STUDENTS + 1):
    attendance = random.randint(40, 100)
    cgpa = round(random.uniform(1.5, 4.0), 2)
    backlogs = random.randint(0, 6)
    lms_logins = random.randint(5, 200)
    assignment_score = random.randint(30, 100)

    if attendance < 60 or cgpa < 2.0 or backlogs > 3:
        dropout_risk = 'HIGH'
    elif attendance < 75 or cgpa < 2.8 or backlogs > 1:
        dropout_risk = 'MEDIUM'
    else:
        dropout_risk = 'LOW'

    students.append({
        'student_id': f'STU{i:05d}',
        'name': f'Student_{i}',
        'age': random.randint(18, 28),
        'gender': random.choice(genders),
        'program': random.choice(programs),
        'semester': random.randint(1, 8),
        'cgpa': cgpa,
        'attendance_percentage': attendance,
        'previous_backlogs': backlogs,
        'lms_logins': lms_logins,
        'assignment_score': assignment_score,
        'family_income': random.choice(income_levels),
        'parent_education': random.choice(parent_edu),
        'location': random.choice(locations),
        'dropout_risk': dropout_risk
    })

df = pd.DataFrame(students)

output_path = r'C:\edupredict\data\students.csv'
df.to_csv(output_path, index=False)

print("=" * 40)
print("Data Generation Complete!")
print(f"Total Students: {len(df)}")
print(f"HIGH Risk:   {len(df[df['dropout_risk']=='HIGH'])}")
print(f"MEDIUM Risk: {len(df[df['dropout_risk']=='MEDIUM'])}")
print(f"LOW Risk:    {len(df[df['dropout_risk']=='LOW'])}")
print(f"File saved: {output_path}")
print("=" * 40)