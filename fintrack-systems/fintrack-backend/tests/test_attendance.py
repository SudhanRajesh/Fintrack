from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app.models.user import User
from app.core import security

def test_attendance_flow(client: TestClient, db: Session):
    # Setup employee
    employee = User(
        email="employee@example.com",
        hashed_password="hashedpassword",
        full_name="Employee",
        role="employee",
        is_active=True
    )
    db.add(employee)
    db.commit()
    db.refresh(employee)

    # Login
    token = security.create_access_token(subject=employee.id)
    headers = {"Authorization": f"Bearer {token}"}

    # Check-in
    checkin_payload = {"latitude": 40.7128, "longitude": -74.0060}
    checkin_response = client.post("/api/v1/attendance/check-in", json=checkin_payload, headers=headers)
    assert checkin_response.status_code == 200
    assert checkin_response.json()["check_in_latitude"] == 40.7128
    assert checkin_response.json()["check_out"] is None

    # Check-in again should fail
    fail_checkin = client.post("/api/v1/attendance/check-in", json=checkin_payload, headers=headers)
    assert fail_checkin.status_code == 400

    # Check-out
    checkout_payload = {"latitude": 40.7130, "longitude": -74.0065}
    checkout_response = client.post("/api/v1/attendance/check-out", json=checkout_payload, headers=headers)
    assert checkout_response.status_code == 200
    assert checkout_response.json()["check_out_latitude"] == 40.7130
    assert checkout_response.json()["check_out"] is not None
