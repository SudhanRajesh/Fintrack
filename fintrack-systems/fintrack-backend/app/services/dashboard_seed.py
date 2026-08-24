from sqlalchemy.orm import Session
from app.models.dashboard import DashboardActivity, DashboardCampaign, DashboardOperationalLog, DashboardTask, DashboardUser
from app.models.user import User
from app.core.security import get_password_hash


CAMPAIGNS = [
    {"id": "camp-1", "name": "Collection", "description": "Standard overdue account collection operations.", "status": "Active", "efficiency": 92, "createdAt": "2023-10-01"},
    {"id": "camp-2", "name": "Recovery", "description": "Asset and vehicle recovery assignments.", "status": "Active", "efficiency": 86, "createdAt": "2023-10-05"},
    {"id": "camp-3", "name": "Legal Notice", "description": "Notice delivery and compliance follow-ups.", "status": "Active", "efficiency": 78, "createdAt": "2023-10-12"},
]

USERS = [
    {"id": "u-1", "employeeId": "EMP-0492", "name": "John Doe", "email": "j.doe@grs.com", "campaign": "Recovery", "role": "Field Agent", "isActive": True, "tasksCount": 14, "lastLocation": "Location unavailable", "avatarInitials": "JD", "speedKmh": 42, "heading": "Heading N", "batteryPercent": 88, "statusType": "Offline"},
    {"id": "u-2", "employeeId": "EMP-0114", "name": "Sarah Connor", "email": "s.connor@grs.com", "campaign": "Collection", "role": "Regional Manager", "isActive": True, "tasksCount": 3, "lastLocation": "Location unavailable", "avatarInitials": "SC", "speedKmh": 0, "heading": "Stationary", "batteryPercent": 95, "statusType": "Offline"},
    {"id": "u-4", "employeeId": "EMP-0518", "name": "J. Anderson", "email": "j.anderson@grs.com", "campaign": "Recovery", "role": "Field Agent", "isActive": True, "tasksCount": 18, "lastLocation": "Location unavailable", "avatarInitials": "JA", "speedKmh": 45, "heading": "Heading N", "batteryPercent": 82, "statusType": "Offline"},
]

TASKS = [
    {"id": "TRK-8822", "name": "Vehicle Repossession", "customer": "John Doe", "customerPhone": "+1 (555) 349-8812", "customerAddress": "742 Evergreen Terrace, Chicago, IL", "customerLandmark": "Opposite Oak Park Medical", "campaign": "Recovery", "amount": 24000, "assignedUser": "Unassigned", "status": "New", "dueDate": "2023-10-28", "createdAt": "2023-10-24 08:30 AM", "coordinates": {"lat": 41.8781, "lng": -87.6298}, "notes": "Immediate retrieval requested.", "comments": [], "timeline": [], "evidencePhotos": []},
    {"id": "TRK-8821", "name": "Asset Recovery", "customer": "Acme Corp Ltd.", "customerPhone": "+1 (555) 902-4411", "customerAddress": "450 North Michigan Ave, Chicago, IL", "customerLandmark": "Magnificent Mile Tower B", "campaign": "Collection", "amount": 12450, "assignedUser": "J. Anderson", "status": "Pending", "dueDate": "2023-10-26", "createdAt": "2023-10-23 11:20 AM", "coordinates": {"lat": 41.8902, "lng": -87.6244}, "notes": "Commercial equipment retrieval.", "comments": [{"id": "c1", "author": "Dispatch Desk", "avatarInitials": "DD", "text": "Loading dock clearance requested.", "timestamp": "Yesterday"}], "timeline": [], "evidencePhotos": []},
]

LOGS = [
    {"id": "log-1", "userId": "EMP-0492", "campaign": "Recovery", "vehicleId": "V-8821", "dateTime": "Oct 12, 14:32", "location": "I-95 Northbound, Mile 42", "avgSpeedMph": 65, "stopDurationMin": 12, "status": "Normal", "signalStrength": "Strong"},
    {"id": "log-2", "userId": "EMP-0114", "campaign": "Collection", "vehicleId": "V-7734", "dateTime": "Oct 12, 15:10", "location": "Rt 22 West, Rest Area B", "avgSpeedMph": 82, "stopDurationMin": 145, "status": "Excessive Stop", "signalStrength": "Weak"},
    {"id": "log-3", "userId": "EMP-0518", "campaign": "Recovery", "vehicleId": "V-9012", "dateTime": "Oct 12, 16:05", "location": "Downtown Distribution Center", "avgSpeedMph": 25, "stopDurationMin": 45, "status": "Normal", "signalStrength": "Disconnected"},
]

ACTIVITY = [{"id": "act-1", "icon": "assignment_turned_in", "iconBg": "bg-[#d8e2ff]", "iconColor": "text-[#0058be]", "actor": "Agent 42", "action": "completed", "target": "T-9921", "timeAgo": "2 mins ago", "location": "North Region"}]


def sync_core_users(db: Session) -> None:
    for dashboard_user in db.query(DashboardUser).all():
        payload = dashboard_user.payload or {}
        email = payload.get("email")
        if not email:
            continue
        core_user = db.query(User).filter(User.email == email).first()
        if core_user:
            core_user.full_name = dashboard_user.name
            core_user.role = payload.get("role", "employee")
            core_user.is_active = bool(dashboard_user.is_active)
            if payload.get("passwordHash"):
                core_user.hashed_password = payload["passwordHash"]
        else:
            db.add(User(
                email=email,
                hashed_password=payload.get("passwordHash") or get_password_hash("password123"),
                full_name=dashboard_user.name,
                role=payload.get("role", "employee"),
                is_active=bool(dashboard_user.is_active),
            ))


def seed_dashboard_data(db: Session) -> None:
    if db.query(DashboardCampaign).first():
        for user in db.query(DashboardUser).all():
            payload = dict(user.payload)
            payload.pop("lat", None)
            payload.pop("lng", None)
            if not payload.get("lastLocation") or payload.get("lastLocation") in {"Chicago, IL", "Los Angeles, CA", "Near W Jackson Blvd, Chicago"}:
                payload["lastLocation"] = "Location unavailable"
            if not payload.get("passwordHash"):
                payload["passwordHash"] = get_password_hash("password123")
            user.payload = payload
        sync_core_users(db)
        db.commit()
        return
    for item in CAMPAIGNS:
        db.add(DashboardCampaign(id=item["id"], name=item["name"], description=item["description"], status=item["status"], efficiency=item["efficiency"], created_at=item["createdAt"]))
    for item in USERS:
        payload = dict(item)
        payload["passwordHash"] = get_password_hash("password123")
        db.add(DashboardUser(id=item["id"], employee_id=item["employeeId"], campaign=item["campaign"], name=item["name"], is_active=1, payload=payload))
    for item in TASKS:
        db.add(DashboardTask(id=item["id"], assigned_user=item["assignedUser"], campaign=item["campaign"], due_date=item["dueDate"], status=item["status"], payload=item))
    for item in LOGS:
        db.add(DashboardOperationalLog(id=item["id"], user_id=item["userId"], campaign=item["campaign"], date_time=item["dateTime"], status=item["status"], payload=item))
    for item in ACTIVITY:
        db.add(DashboardActivity(id=item["id"], time_ago=item["timeAgo"], payload=item))
    db.commit()
    sync_core_users(db)
    db.commit()
