from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict

class PhotoBase(BaseModel):
    description: Optional[str] = None

class PhotoCreate(PhotoBase):
    pass

class PhotoInDBBase(PhotoBase):
    id: int
    task_id: int
    user_id: int
    file_path: str
    uploaded_at: datetime

    model_config = ConfigDict(from_attributes=True)

class Photo(PhotoInDBBase):
    pass
