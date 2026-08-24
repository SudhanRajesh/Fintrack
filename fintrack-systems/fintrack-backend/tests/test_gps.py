from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app.models.user import User
from app.core import security

def test_gps_tracking_flow(client: TestClient, db: Session):
    # Setup supervisor and employee
    supervisor = User(
        email="supervisor@example.com",
        hashed_password="hashedpassword",
        full_name="Supervisor",
        role="supervisor",
        is_active=True
    )
    employee = User(
        email="employee@example.com",
        hashed_password="hashedpassword",
        full_name="Employee",
        role="employee",
        is_active=True
    )
    db.add(supervisor)
    db.add(employee)
    db.commit()
    db.refresh(supervisor)
    db.refresh(employee)

    # Login as employee to ping coordinates
    token_emp = security.create_access_token(subject=employee.id)
    headers_emp = {"Authorization": f"Bearer {token_emp}"}

    ping_payload = {"latitude": 34.0522, "longitude": -118.2437}
    ping_response = client.post("/api/v1/gps/ping", json=ping_payload, headers=headers_emp)
    assert ping_response.status_code == 201
    assert ping_response.json()["latitude"] == 34.0522

    # Login as supervisor to read history
    token_sup = security.create_access_token(subject=supervisor.id)
    headers_sup = {"Authorization": f"Bearer {token_sup}"}

    history_response = client.get(f"/api/v1/gps/{employee.id}", headers=headers_sup)
    assert history_response.status_code == 200
    assert len(history_response.json()) == 1
    assert history_response.json()[0]["latitude"] == 34.0522

    # Employee checking other employee's history should be forbidden
    other_emp = User(
        email="other@example.com",
        hashed_password="hashedpassword",
        is_active=True
    )
    db.add(other_emp)
    db.commit()
    db.refresh(other_emp)
    
    headers_other = {"Authorization": f"Bearer {security.create_access_token(subject=other_emp.id)}"}
    fail_response = client.get(f"/api/v1/gps/{employee.id}", headers=headers_other)
    assert fail_response.status_code == 403
