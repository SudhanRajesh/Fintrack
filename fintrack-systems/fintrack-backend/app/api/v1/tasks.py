from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.services.task_service import task_service
from app.schemas.task import Task, TaskCreate, TaskUpdate
from app.models.user import User as UserModel

router = APIRouter()

@router.get("/", response_model=List[Task])
def read_tasks(
    db: Session = Depends(get_db),
    assignee_id: Optional[int] = None,
    creator_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 100,
    current_user: UserModel = Depends(get_current_user)
) -> Any:
    """
    Retrieve a list of tasks, optionally filtered by creator or assignee.
    """
    # Regular employees can only query their own tasks unless they are supervisor/admin
    if not current_user.is_superuser and current_user.role != "supervisor":
        assignee_id = current_user.id
        creator_id = None
        
    return task_service.get_multi(
        db, 
        assignee_id=assignee_id, 
        creator_id=creator_id, 
        skip=skip, 
        limit=limit
    )

@router.post("/", response_model=Task, status_code=status.HTTP_201_CREATED)
def create_task(
    task_in: TaskCreate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
) -> Any:
    """
    Create a new task. Only admins or supervisors can create tasks.
    """
    if not current_user.is_superuser and current_user.role != "supervisor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators or supervisors can create tasks"
        )
    return task_service.create(db, obj_in=task_in, creator_id=current_user.id)

@router.get("/{task_id}", response_model=Task)
def read_task_by_id(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
) -> Any:
    """
    Get detailed information about a single task.
    """
    task = task_service.get(db, task_id=task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    if (task.assignee_id != current_user.id and 
            task.creator_id != current_user.id and 
            not current_user.is_superuser and 
            current_user.role != "supervisor"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to view this task"
        )
    return task

@router.put("/{task_id}", response_model=Task)
def update_task(
    task_id: int,
    task_in: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
) -> Any:
    """
    Update details or progress status of a task.
    """
    task = task_service.get(db, task_id=task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    # Standard employee can only update the status of their assigned tasks
    is_assignee = task.assignee_id == current_user.id
    is_privileged = current_user.is_superuser or current_user.role == "supervisor"
    
    if not is_assignee and not is_privileged:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to modify this task"
        )
        
    if not is_privileged and is_assignee:
        # Standard employee can only change the status
        allowed_update = TaskUpdate(status=task_in.status)
        return task_service.update(db, db_obj=task, obj_in=allowed_update)
        
    return task_service.update(db, db_obj=task, obj_in=task_in)
