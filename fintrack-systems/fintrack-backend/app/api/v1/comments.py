from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.services.task_service import task_service
from app.schemas.comment import Comment, CommentCreate
from app.models.user import User as UserModel

router = APIRouter()

@router.post("/{task_id}", response_model=Comment, status_code=status.HTTP_201_CREATED)
def add_comment_to_task(
    task_id: int,
    payload: CommentCreate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
) -> Any:
    """
    Add a text comment to a specific task.
    """
    task = task_service.get(db, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    # Standard employee can only comment on tasks assigned to them
    if (task.assignee_id != current_user.id and 
            task.creator_id != current_user.id and 
            not current_user.is_superuser and 
            current_user.role != "supervisor"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to comment on this task"
        )
        
    return task_service.add_comment(
        db, 
        task_id=task_id, 
        user_id=current_user.id, 
        content=payload.content
    )

@router.get("/{task_id}", response_model=List[Comment])
def read_task_comments(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
) -> Any:
    """
    List all comments attached to a specific task.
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
            detail="You do not have access to view comments on this task"
        )
        
    return task.comments
