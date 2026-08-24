from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.dashboard import DashboardAttendance, DashboardOperationalLog, DashboardUser
from app.models.user import User


def test_dashboard_user_and_mobile_attendance_are_persisted(client: TestClient, db: Session):
    user_payload = {
        "id": "u-persisted",
        "employeeId": "EMP-900",
        "name": "Persisted Agent",
        "email": "persisted@example.com",
        "password": "password123",
        "campaign": "North",
        "role": "Field Agent",
        "isActive": True,
        "tasksCount": 0,
        "avatarInitials": "PA",
        "statusType": "Active",
    }

    response = client.post("/api/v1/dashboard/users", json=user_payload)

    assert response.status_code == 200
    assert db.query(DashboardUser).filter_by(id="u-persisted").one().payload["email"] == "persisted@example.com"
    assert db.query(User).filter_by(email="persisted@example.com").one().full_name == "Persisted Agent"

    update_response = client.put("/api/v1/dashboard/users/u-persisted", json={
        **{key: value for key, value in user_payload.items() if key != "password"},
        "name": "Updated Agent",
        "email": "updated@example.com",
        "employeeId": "EMP-901",
        "campaign": "Collection",
        "role": "Regional Manager",
        "lastLocation": "New York, NY",
    })
    assert update_response.status_code == 200
    updated_record = db.query(DashboardUser).filter_by(id="u-persisted").one()
    assert updated_record.name == "Updated Agent"
    assert updated_record.employee_id == "EMP-901"
    assert updated_record.payload["lastLocation"] == "New York, NY"
    assert db.query(User).filter_by(email="updated@example.com").one().full_name == "Updated Agent"

    client.post("/api/v1/mobile/attendance/check-in", json={
        "employeeId": "EMP-900",
        "latitude": 40.7128,
        "longitude": -74.006,
        "batteryPercent": 73,
        "recordedAt": "2026-08-20T12:00:00Z",
    })
    gps_response = client.post("/api/v1/mobile/gps", json={
        "employeeId": "EMP-900",
        "latitude": 40.7128,
        "longitude": -74.006,
        "batteryPercent": 73,
        "batterySource": "device",
        "recordedAt": "2026-08-20T12:00:01Z",
    })
    assert gps_response.status_code == 200
    assert gps_response.json()["batteryPercent"] == 73
    stored_log = db.query(DashboardOperationalLog).filter_by(id="mobile-gps-EMP-900-2026-08-20T12:00:01Z").one()
    assert stored_log.payload["batteryPercent"] == 73
    assert stored_log.payload["batterySource"] == "device"

    attendance = db.query(DashboardAttendance).filter_by(employee_id="EMP-900").one()
    assert attendance.check_in_latitude == "40.7128"
    checkin_log = db.query(DashboardOperationalLog).filter_by(id="mobile-gps-EMP-900-2026-08-20T12:00:00Z").one()
    assert checkin_log.payload["batteryPercent"] == 73
    bootstrap = client.get("/api/v1/dashboard/bootstrap").json()
    assert bootstrap["attendance"][0]["loginLatitude"] == "40.7128"
    assert bootstrap["attendance"][0]["loginLongitude"] == "-74.006"


def test_mobile_task_start_is_visible_in_dashboard(client: TestClient, db: Session):
    response = client.post("/api/v1/dashboard/tasks", json={
        "id": "TASK-START-1",
        "name": "Recovery Task",
        "customer": "Customer",
        "assignedUser": "Persisted Agent",
        "campaign": "Collection",
        "status": "New",
        "dueDate": "2026-08-20",
        "coordinates": {"lat": 40.7128, "lng": -74.006},
    })
    assert response.status_code == 200

    update_response = client.put("/api/v1/mobile/tasks/TASK-START-1", json={"status": "in_progress"})
    assert update_response.status_code == 200
    assert update_response.json()["status"] == "in_progress"

    bootstrap = client.get("/api/v1/dashboard/bootstrap").json()
    task = next(item for item in bootstrap["tasks"] if item["id"] == "TASK-START-1")
    assert task["status"] == "In Progress"