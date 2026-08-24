from datetime import datetime
from typing import Any, Dict
from fastapi import APIRouter, HTTPException
from sqlalchemy.orm import Session
from fastapi import Depends
from app.core.database import get_db
from app.models.dashboard import DashboardAttendance, DashboardOperationalLog, DashboardTask, DashboardUser
from app.core.security import get_password_hash, verify_password, create_access_token

router = APIRouter()


def _mobile_task(task: DashboardTask) -> Dict[str, Any]:
    payload = dict(task.payload)
    mobile_status = str(payload.get("status", task.status)).lower().replace(" ", "_")
    return {
        "id": payload.get("id", task.id),
        "accountId": payload.get("accountId", ""),
        "customerName": payload.get("customerName", payload.get("customer", "")),
        "status": mobile_status,
        "priority": payload.get("priority", "medium"),
        "amountDue": payload.get("amountDue", payload.get("amount", 0)),
        "currency": payload.get("currency", "$"),
        "amountCollected": payload.get("amountCollected"),
        "dueDate": payload.get("dueDate", ""),
        "completedAt": payload.get("completedAt"),
        "phonePrimary": payload.get("phonePrimary", payload.get("customerPhone", "")),
        "phoneSecondary": payload.get("customerPhoneSecondary"),
        "address": payload.get("address", payload.get("customerAddress", "")),
        "landmark": payload.get("landmark", payload.get("customerLandmark", "")),
        "district": payload.get("district", ""),
        "notes": payload.get("notes", ""),
        "evidence": payload.get("evidence", []),
        "pendingReason": payload.get("pendingReason"),
        "pendingComment": payload.get("pendingComment"),
        "location": {
            "lat": payload.get("location", payload.get("coordinates", {})).get("lat", 0),
            "lng": payload.get("location", payload.get("coordinates", {})).get("lng", 0),
            "accuracy": payload.get("locationAccuracy", "High Accuracy"),
        },
    }


def _bootstrap_for_user(user: DashboardUser, db: Session) -> Dict[str, Any]:
    profile = dict(user.payload)
    profile.pop("password", None)
    profile.setdefault("branch", "Main Branch")
    profile.setdefault("zone", "Assigned Zone")
    profile.setdefault("phone", "")
    profile.setdefault("avatarUrl", profile.get("avatar", ""))
    profile.setdefault("totalTasksToday", profile.get("tasksCount", 0))
    profile.setdefault("completedTasksToday", 0)
    profile.setdefault("pendingTasksToday", 0)
    profile.setdefault("distanceCoveredKm", 0)
    profile.setdefault("gpsActive", True)
    profile.setdefault("lastSyncTime", "Just now")
    attendance = db.query(DashboardAttendance).filter(DashboardAttendance.employee_id == user.employee_id).first()
    return {
        "profile": profile,
        "tasks": [_mobile_task(task) for task in db.query(DashboardTask).filter((DashboardTask.assigned_user == user.name) | (DashboardTask.assigned_user == "Unassigned")).all()],
        "attendance": {
            "isCheckedIn": bool(attendance and attendance.check_in_at and not attendance.check_out_at),
            "checkInTime": attendance.check_in_at if attendance else "",
            "checkInDate": attendance.check_in_at.split("T")[0] if attendance and attendance.check_in_at else "",
            "checkOutTime": attendance.check_out_at if attendance else "",
            "locationName": attendance.login_location if attendance else "",
            "coordinates": {"lat": attendance.check_in_latitude if attendance else "", "lng": attendance.check_in_longitude if attendance else ""},
            "accuracy": "Device GPS",
        },
    }


@router.post("/login")
def mobile_login(payload: Dict[str, str], db: Session = Depends(get_db)) -> Dict[str, Any]:
    user = db.query(DashboardUser).filter(DashboardUser.employee_id == payload.get("employeeId")).first()
    stored_hash = (user.payload or {}).get("passwordHash") if user else None
    if not user or not user.is_active or not stored_hash or not verify_password(payload.get("password", ""), stored_hash):
        raise HTTPException(status_code=401, detail="Invalid employee ID or password")
    return {"accessToken": create_access_token(user.employee_id), **_bootstrap_for_user(user, db)}


@router.get("/bootstrap")
def mobile_bootstrap(employee_id: str, db: Session = Depends(get_db)) -> Dict[str, Any]:
    user = db.query(DashboardUser).filter(DashboardUser.employee_id == employee_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Employee not found")

    return _bootstrap_for_user(user, db)


@router.put("/tasks/{task_id}")
def update_mobile_task(task_id: str, payload: Dict[str, Any], db: Session = Depends(get_db)) -> Dict[str, Any]:
    task = db.query(DashboardTask).filter(DashboardTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    updated = dict(task.payload)
    updated.update(payload)
    status = str(updated.get("status", task.status)).lower().replace(" ", "_")
    status_map = {
        "new": "New",
        "in_progress": "In Progress",
        "pending": "Pending",
        "reassigned": "Reassigned",
        "completed": "Completed",
    }
    updated["status"] = status_map.get(status, task.status)
    task.payload = updated
    task.status = updated["status"]
    db.commit()
    return _mobile_task(task)


@router.post("/gps")
def record_mobile_gps(payload: Dict[str, Any], db: Session = Depends(get_db)) -> Dict[str, Any]:
    required = ("employeeId", "latitude", "longitude")
    if any(field not in payload for field in required):
        raise HTTPException(status_code=422, detail=f"Required fields: {', '.join(required)}")
    attendance = db.query(DashboardAttendance).filter(DashboardAttendance.employee_id == payload["employeeId"]).first()
    if not attendance or not attendance.check_in_at:
        raise HTTPException(status_code=409, detail="GPS tracking requires an active attendance session")
    try:
        recorded_at = datetime.fromisoformat(str(payload.get("recordedAt", "")).replace("Z", "+00:00"))
        check_in_at = datetime.fromisoformat(attendance.check_in_at.replace("Z", "+00:00"))
        check_out_at = datetime.fromisoformat(attendance.check_out_at.replace("Z", "+00:00")) if attendance.check_out_at else None
    except ValueError as error:
        raise HTTPException(status_code=422, detail="recordedAt must be an ISO timestamp") from error
    if recorded_at < check_in_at or (check_out_at and recorded_at > check_out_at):
        raise HTTPException(status_code=409, detail="GPS timestamp is outside the attendance session")
    log_id = payload.get("eventId") or f"mobile-gps-{payload['employeeId']}-{payload.get('recordedAt', 'now')}"
    battery_percent = payload.get("batteryPercent")
    log = DashboardOperationalLog(
        id=log_id,
        user_id=payload["employeeId"], campaign=payload.get("campaign", ""),
        date_time=payload.get("recordedAt", ""), status="Normal", payload={
            "id": log_id,
            "userId": payload["employeeId"],
            **payload,
            "batteryPercent": battery_percent,
            "vehicleId": payload.get("vehicleId", payload["employeeId"]),
            "dateTime": payload.get("recordedAt", ""),
            "location": f"{payload['latitude']}, {payload['longitude']}",
            "avgSpeedMph": round(float(payload.get("speedKmh", 0)) * 0.621371, 1),
            "stopDurationMin": payload.get("stopDurationMin", 0),
            "status": payload.get("status", "Normal"),
            "signalStrength": payload.get("signalStrength", "Strong"),
        },
    )
    db.merge(log)
    db.commit()
    return {**payload, "batteryPercent": battery_percent}


def _record_checkin_gps(payload: Dict[str, Any], db: Session) -> None:
    if payload.get("latitude") is None or payload.get("longitude") is None:
        return
    record_mobile_gps(payload, db)


@router.post("/attendance/check-in")
def mobile_check_in(payload: Dict[str, Any], db: Session = Depends(get_db)) -> Dict[str, Any]:
    attendance = db.query(DashboardAttendance).filter(DashboardAttendance.employee_id == payload["employeeId"]).first() or DashboardAttendance(employee_id=payload["employeeId"])
    attendance.check_in_at = payload["recordedAt"]
    attendance.check_out_at = None
    attendance.check_in_latitude = str(payload.get("latitude", ""))
    attendance.check_in_longitude = str(payload.get("longitude", ""))
    attendance.login_location = payload.get("locationName", "GPS location")
    db.merge(attendance)
    db.commit()
    _record_checkin_gps(payload, db)
    return {"isCheckedIn": True, **payload}


@router.post("/attendance/check-out")
def mobile_check_out(payload: Dict[str, Any], db: Session = Depends(get_db)) -> Dict[str, Any]:
    attendance = db.query(DashboardAttendance).filter(DashboardAttendance.employee_id == payload["employeeId"]).first()
    if not attendance:
        raise HTTPException(status_code=404, detail="No active attendance record")
    attendance.check_out_at = payload["recordedAt"]
    attendance.check_out_latitude = str(payload.get("latitude", ""))
    attendance.check_out_longitude = str(payload.get("longitude", ""))
    attendance.logout_location = payload.get("locationName", "GPS location")
    db.commit()
    _record_checkin_gps({**payload, "status": "Sign-off"}, db)
    return {"isCheckedIn": False, **payload}
