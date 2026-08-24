from datetime import date
from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.services.gps_service import gps_service
from app.schemas.gps import GPSLocation, GPSLocationCreate
from app.models.user import User as UserModel

router = APIRouter()

@router.post("/ping", response_model=GPSLocation, status_code=status.HTTP_201_CREATED)
def ping_location(
    payload: GPSLocationCreate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
) -> Any:
    """
    Log current GPS coordinates for live location tracking.
    """
    return gps_service.log_location(
        db, 
        user_id=current_user.id, 
        latitude=payload.latitude, 
        longitude=payload.longitude
    )

@router.get("/{user_id}", response_model=List[GPSLocation])
def read_gps_history(
    user_id: int,
    date_filter: Optional[date] = None,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
) -> Any:
    """
    Retrieve tracked location log history for a specific employee. 
    Admins and supervisors can view any user; employees can only view themselves.
    """
    if current_user.id != user_id and not current_user.is_superuser and current_user.role != "supervisor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to track this employee's path history"
        )
    return gps_service.get_user_history(db, user_id=user_id, date_filter=date_filter)
