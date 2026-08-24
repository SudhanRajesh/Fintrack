from typing import Any, List, Optional
from fastapi import APIRouter, Depends, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.services.photo_service import photo_service
from app.services.task_service import task_service
from app.schemas.photo import Photo
from app.models.user import User as UserModel

router = APIRouter()

@router.post("/{task_id}", response_model=Photo, status_code=status.HTTP_201_CREATED)
def upload_task_photo(
    task_id: int,
    file: UploadFile = File(...),
    description: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
) -> Any:
    """
    Upload a picture as proof of task completion.
    """
    return photo_service.upload_task_photo(
        db, 
        task_id=task_id, 
        user_id=current_user.id, 
        upload_file=file, 
        description=description
    )

@router.get("/{task_id}", response_model=List[Photo])
def read_task_photos(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
) -> Any:
    """
    List all photo records uploaded as verification for a specific task.
    """
    task = task_service.get(db, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    if (task.assignee_id != current_user.id and 
            task.creator_id != current_user.id and 
            not current_user.is_superuser and 
            current_user.role != "supervisor"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to view photos for this task"
        )
        
    return task.photos
