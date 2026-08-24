from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user, get_current_active_superuser
from app.services.attendance_service import attendance_service
from app.schemas.attendance import Attendance, AttendanceCheckIn, AttendanceCheckOut
from app.models.user import User as UserModel

router = APIRouter()

@router.post("/check-in", response_model=Attendance)
def check_in(
    payload: AttendanceCheckIn,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
) -> Any:
    """
    Clock in for today's shift with current geographic coordinates.
    """
    try:
        return attendance_service.check_in(
            db, 
            user_id=current_user.id, 
            lat=payload.latitude, 
            lon=payload.longitude
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.post("/check-out", response_model=Attendance)
def check_out(
    payload: AttendanceCheckOut,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
) -> Any:
    """
    Clock out from today's shift with current coordinates.
    """
    try:
        return attendance_service.check_out(
            db, 
            user_id=current_user.id, 
            lat=payload.latitude, 
            lon=payload.longitude
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.get("/me", response_model=List[Attendance])
def read_my_attendance(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: UserModel = Depends(get_current_user)
) -> Any:
    """
    Retrieve attendance logs for the current employee.
    """
    return attendance_service.get_user_records(db, user_id=current_user.id, skip=skip, limit=limit)

@router.get("/", response_model=List[Attendance])
def read_all_attendance(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: UserModel = Depends(get_current_active_superuser)
) -> Any:
    """
    Retrieve all attendance logs. Admin privileges required.
    """
    return attendance_service.get_all_records(db, skip=skip, limit=limit)
