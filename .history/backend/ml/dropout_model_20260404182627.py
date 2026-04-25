import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score
from sklearn.preprocessing import LabelEncoder
import joblib
import os

print("=" * 40)
print("EduPredict - ML Model Training")
print("=" * 40)

df = pd.read_csv(r'C:\edupredict\data\students.csv')
print(f"Data loaded: {len(df)} students")

le = LabelEncoder()
df['gender_enc'] = le.fit_transform(df['gender'])
df['program_enc'] = le.fit_transform(df['program'])
df['income_enc'] = le.fit_transform(df['family_income'])
df['location_enc'] = le.fit_transform(df['location'])
df['parent_edu_enc'] = le.fit_transform(df['parent_education'])

risk_map = {'LOW': 0, 'MEDIUM': 1, 'HIGH': 2}
df['risk_encoded'] = df['dropout_risk'].map(risk_map)

features = [
    'cgpa',
    'attendance_percentage',
    'previous_backlogs',
    'lms_logins',
    'assignment_score',
    'age',
    'semester',
    'gender_enc',
    'program_enc',
    'income_enc',
    'location_enc',
    'parent_edu_enc'
]

X = df[features]
y = df['risk_encoded']

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print(f"Training samples: {len(X_train)}")
print(f"Testing samples:  {len(X_test)}")

print("\nTraining Random Forest model...")
model = RandomForestClassifier(
    n_estimators=100,
    max_depth=10,
    random_state=42
)
model.fit(X_train, y_train)

y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)

print(f"\nModel Accuracy: {round(accuracy * 100, 2)}%")
print("\nDetailed Report:")
print(classification_report(y_test, y_pred,
      target_names=['LOW', 'MEDIUM', 'HIGH']))

os.makedirs(r'C:\edupredict\models', exist_ok=True)
model_path = r'C:\edupredict\models\dropout_model.pkl'
joblib.dump(model, model_path)

importance_df = pd.DataFrame({
    'feature': features,
    'importance': model.feature_importances_
}).sort_values('importance', ascending=False)

print("\nTop Features:")
print(importance_df.to_string(index=False))

print("\n" + "=" * 40)
print(f"Model saved: {model_path}")
print("=" * 40)