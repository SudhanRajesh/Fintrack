from fastapi import APIRouter
from app.api.v1 import auth, users, tasks, attendance, gps, comments, photos, reports, dashboard, mobile

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(tasks.router, prefix="/tasks", tags=["tasks"])
api_router.include_router(attendance.router, prefix="/attendance", tags=["attendance"])
api_router.include_router(gps.router, prefix="/gps", tags=["gps"])
api_router.include_router(comments.router, prefix="/comments", tags=["comments"])
api_router.include_router(photos.router, prefix="/photos", tags=["photos"])
api_router.include_router(reports.router, prefix="/reports", tags=["reports"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
api_router.include_router(mobile.router, prefix="/mobile", tags=["mobile"])
