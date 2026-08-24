from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app.models.user import User

def test_read_users_as_superuser(client: TestClient, db: Session):
    # Register normal employee
    client.post("/api/v1/auth/register", json={
        "email": "employee@example.com",
        "password": "password",
        "full_name": "Employee"
    })
    
    # Create superuser in DB
    admin = User(
        email="admin@example.com",
        hashed_password="hashed_admin_password", # dummy
        full_name="Admin User",
        is_superuser=True,
        is_active=True
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)

    # Login as admin (we will override authenticate, or simply generate access token directly)
    from app.core import security
    token = security.create_access_token(subject=admin.id)
    headers = {"Authorization": f"Bearer {token}"}
    
    response = client.get("/api/v1/users/", headers=headers)
    assert response.status_code == 200
    users = response.json()
    assert len(users) >= 2

def test_read_users_forbidden_for_employee(client: TestClient):
    # Register and Login as normal employee
    client.post("/api/v1/auth/register", json={
        "email": "employee@example.com",
        "password": "password",
        "full_name": "Employee"
    })
    login_response = client.post("/api/v1/auth/login", data={
        "username": "employee@example.com",
        "password": "password"
    })
    token = login_response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # Get all users should fail for employee
    response = client.get("/api/v1/users/", headers=headers)
    assert response.status_code == 403
