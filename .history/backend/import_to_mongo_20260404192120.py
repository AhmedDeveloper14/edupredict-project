import pandas as pd
from pymongo import MongoClient

client = MongoClient('mongodb://localhost:27017/')
db = client['edupredict']

df = pd.read_csv(r'C:\edupredict\data\students.csv')
records = df.to_dict('records')

db['students'].drop()
db['students'].insert_many(records)

print(f"Imported {len(records)} students to MongoDB")
print(f"Sample record: {db['students'].find_one({}, {'_id': 0})}")