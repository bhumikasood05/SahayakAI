from fastapi.testclient import TestClient

from app.database import SessionLocal
from app import models
from app.main import app


client = TestClient(app)


def test_login_accepts_json_payload():
    db = SessionLocal()
    try:
        db.query(models.User).filter(models.User.email == "jsonuser@example.com").delete()
        db.commit()
    finally:
        db.close()

    register_response = client.post(
        "/users",
        json={
            "name": "JSON User",
            "email": "jsonuser@example.com",
            "password": "secret123",
        },
    )
    assert register_response.status_code == 200, register_response.text

    login_response = client.post(
        "/login",
        json={"email": "jsonuser@example.com", "password": "secret123"},
    )

    assert login_response.status_code == 200, login_response.text
    payload = login_response.json()
    assert payload["token_type"] == "bearer"
    assert payload["access_token"]
