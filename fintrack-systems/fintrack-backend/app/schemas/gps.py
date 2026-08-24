from datetime import datetime
from pydantic import BaseModel, ConfigDict

class GPSLocationBase(BaseModel):
    latitude: float
    longitude: float

class GPSLocationCreate(GPSLocationBase):
    pass

class GPSLocationInDBBase(GPSLocationBase):
    id: int
    user_id: int
    recorded_at: datetime

    model_config = ConfigDict(from_attributes=True)

class GPSLocation(GPSLocationInDBBase):
    pass
