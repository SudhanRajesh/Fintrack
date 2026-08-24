from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict

class AttendanceBase(BaseModel):
    user_id: Optional[int] = None
    check_in: Optional[datetime] = None
    check_out: Optional[datetime] = None
    check_in_latitude: Optional[float] = None
    check_in_longitude: Optional[float] = None
    check_out_latitude: Optional[float] = None
    check_out_longitude: Optional[float] = None
    status: Optional[str] = "present"

class AttendanceCheckIn(BaseModel):
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class AttendanceCheckOut(BaseModel):
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class AttendanceInDBBase(AttendanceBase):
    id: int
    user_id: int
    check_in: datetime

    model_config = ConfigDict(from_attributes=True)

class Attendance(AttendanceInDBBase):
    pass
