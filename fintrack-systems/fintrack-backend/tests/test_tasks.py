from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app.models.user import User
from app.core import security

def test_create_and_update_task(client: TestClient, db: Session):
    # Setup supervisor
    supervisor = User(
        email="supervisor@example.com",
        hashed_password="hashedpassword",
        full_name="Supervisor",
        role="supervisor",
        is_active=True
    )
    db.add(supervisor)
    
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
    db.refresh(supervisor)
    db.refresh(employee)

    # Login as supervisor
    token_supervisor = security.create_access_token(subject=supervisor.id)
    headers_supervisor = {"Authorization": f"Bearer {token_supervisor}"}

    # Create task
    task_payload = {
        "title": "Clean Office Floor",
        "description": "Clean and mop the third-floor reception area.",
        "assignee_id": employee.id
    }
    create_response = client.post("/api/v1/tasks/", json=task_payload, headers=headers_supervisor)
    assert create_response.status_code == 201
    task_id = create_response.json()["id"]

    # Login as employee
    token_employee = security.create_access_token(subject=employee.id)
    headers_employee = {"Authorization": f"Bearer {token_employee}"}

    # Get my tasks
    tasks_response = client.get("/api/v1/tasks/", headers=headers_employee)
    assert tasks_response.status_code == 200
    assert len(tasks_response.json()) == 1
    assert tasks_response.json()[0]["title"] == "Clean Office Floor"

    # Update task status as employee
    update_payload = {"status": "in_progress"}
    update_response = client.put(f"/api/v1/tasks/{task_id}", json=update_payload, headers=headers_employee)
    assert update_response.status_code == 200
    assert update_response.json()["status"] == "in_progress"
