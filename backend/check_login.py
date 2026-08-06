import sys
sys.path.append('.')

from fastapi.testclient import TestClient
from app.main import app
from app import models
from app.database import SessionLocal

client = TestClient(app)
db = SessionLocal()
try:
    db.query(models.User).filter(models.User.email == 'jsonuser@example.com').delete()
    db.commit()
finally:
    db.close()

register_response = client.post('/users', json={'name':'JSON User','email':'jsonuser@example.com','password':'secret123'})
print('register_status', register_response.status_code)
print(register_response.text)
login_response = client.post('/login', json={'email':'jsonuser@example.com','password':'secret123'})
print('login_status', login_response.status_code)
print(login_response.text)
