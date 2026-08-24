from typing import Any, Dict, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.dashboard import DashboardActivity, DashboardCampaign, DashboardOperationalLog, DashboardTask, DashboardUser
from app.models.dashboard import DashboardAttendance
from app.models.user import User
from app.core.security import get_password_hash

router = APIRouter()


def _payload(record: Any) -> Dict[str, Any]:
    return record.payload


@router.get("/bootstrap")
def get_bootstrap(db: Session = Depends(get_db)) -> Dict[str, List[Dict[str, Any]]]:
    attendance = [{
        "employeeId": item.employee_id, "loginAt": item.check_in_at, "logoutAt": item.check_out_at,
        "loginLocation": item.login_location, "logoutLocation": item.logout_location,
        "loginLatitude": item.check_in_latitude, "loginLongitude": item.check_in_longitude,
    } for item in db.query(DashboardAttendance).all()]
    active_employee_ids = {item["employeeId"] for item in attendance if item["loginAt"] and not item["logoutAt"]}
    users = []
    for user in db.query(DashboardUser).all():
        profile = {key: value for key, value in _payload(user).items() if key not in {"password", "passwordHash", "lat", "lng"}}
        profile["isActive"] = user.employee_id in active_employee_ids
        users.append(profile)
    return {
        "campaigns": [{
            "id": campaign.id, "name": campaign.name, "description": campaign.description,
            "status": campaign.status, "efficiency": campaign.efficiency, "createdAt": campaign.created_at,
        } for campaign in db.query(DashboardCampaign).order_by(DashboardCampaign.created_at).all()],
        "users": users,
        "tasks": [_payload(task) for task in db.query(DashboardTask).all()],
        "logs": [{
            **_payload(log), "id": log.id, "userId": log.user_id,
            "campaign": log.campaign, "dateTime": log.date_time, "status": log.status,
        } for log in db.query(DashboardOperationalLog).all()],
        "activityFeed": [_payload(item) for item in db.query(DashboardActivity).all()],
        "attendance": attendance,
    }


@router.post("/campaigns")
def create_campaign(payload: Dict[str, Any], db: Session = Depends(get_db)) -> Dict[str, Any]:
    if db.query(DashboardCampaign).filter(DashboardCampaign.name == payload.get("name")).first():
        raise HTTPException(status_code=409, detail="Campaign already exists")
    record = DashboardCampaign(
        id=payload["id"], name=payload["name"], description=payload.get("description", ""),
        status=payload.get("status", "Active"), efficiency=payload.get("efficiency", 0),
        created_at=payload.get("createdAt", ""),
    )
    db.add(record)
    db.commit()
    return payload


@router.post("/users")
def create_user(payload: Dict[str, Any], db: Session = Depends(get_db)) -> Dict[str, Any]:
    payload = dict(payload)
    password = payload.pop("password", "")
    if len(password) < 8:
        raise HTTPException(status_code=422, detail="Password must contain at least 8 characters")
    payload["passwordHash"] = get_password_hash(password)
    record = DashboardUser(
        id=payload["id"], employee_id=payload["employeeId"], campaign=payload["campaign"],
        name=payload["name"], is_active=1 if payload.get("isActive", True) else 0, payload=payload,
    )
    db.merge(record)
    canonical_user = db.query(User).filter(User.email == payload["email"]).first()
    if canonical_user:
        canonical_user.hashed_password = payload["passwordHash"]
        canonical_user.full_name = payload["name"]
        canonical_user.role = payload.get("role", "employee")
        canonical_user.is_active = payload.get("isActive", True)
    else:
        db.add(User(
            email=payload["email"],
            hashed_password=payload["passwordHash"],
            full_name=payload["name"],
            role=payload.get("role", "employee"),
            is_active=payload.get("isActive", True),
        ))
    db.commit()
    response = dict(payload)
    response.pop("passwordHash", None)
    return response


@router.put("/users/{user_id}")
def update_user(user_id: str, payload: Dict[str, Any], db: Session = Depends(get_db)) -> Dict[str, Any]:
    record = db.query(DashboardUser).filter(DashboardUser.id == user_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Dashboard user not found")
    previous_email = record.payload.get("email")
    payload = dict(payload)
    payload.pop("password", None)
    payload["passwordHash"] = record.payload.get("passwordHash", "")
    record.employee_id = payload["employeeId"]
    record.campaign = payload["campaign"]
    record.name = payload["name"]
    record.is_active = 1 if payload.get("isActive", True) else 0
    record.payload = payload
    canonical_user = db.query(User).filter(User.email == previous_email).first()
    if canonical_user and payload["email"] != previous_email:
        canonical_user.email = payload["email"]
    if canonical_user:
        canonical_user.full_name = payload["name"]
        canonical_user.role = payload.get("role", "employee")
        canonical_user.is_active = payload.get("isActive", True)
    db.commit()
    response = dict(payload)
    response.pop("passwordHash", None)
    return response


@router.delete("/users/{user_id}", status_code=204)
def delete_user(user_id: str, db: Session = Depends(get_db)) -> None:
    record = db.query(DashboardUser).filter(DashboardUser.id == user_id).first()
    if record:
        db.delete(record)
        db.commit()


@router.post("/tasks")
def create_task(payload: Dict[str, Any], db: Session = Depends(get_db)) -> Dict[str, Any]:
    record = DashboardTask(
        id=payload["id"], assigned_user=payload["assignedUser"], campaign=payload["campaign"],
        due_date=payload["dueDate"], status=payload["status"], payload=payload,
    )
    db.merge(record)
    db.commit()
    return payload


@router.put("/tasks/{task_id}")
def update_task(task_id: str, payload: Dict[str, Any], db: Session = Depends(get_db)) -> Dict[str, Any]:
    record = db.query(DashboardTask).filter(DashboardTask.id == task_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Dashboard task not found")
    record.assigned_user = payload["assignedUser"]
    record.campaign = payload["campaign"]
    record.due_date = payload["dueDate"]
    record.status = payload["status"]
    record.payload = payload
    db.commit()
    return payload


@router.delete("/tasks/{task_id}", status_code=204)
def delete_task(task_id: str, db: Session = Depends(get_db)) -> None:
    record = db.query(DashboardTask).filter(DashboardTask.id == task_id).first()
    if record:
        db.delete(record)
        db.commit()
