from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.task import Task
from app.models.comment import Comment
from app.models.photo import Photo
from app.schemas.task import TaskCreate, TaskUpdate

class TaskService:
    @staticmethod
    def get(db: Session, task_id: int) -> Optional[Task]:
        return db.query(Task).filter(Task.id == task_id).first()

    @staticmethod
    def get_multi(
        db: Session, 
        assignee_id: Optional[int] = None, 
        creator_id: Optional[int] = None,
        skip: int = 0, 
        limit: int = 100
    ) -> List[Task]:
        query = db.query(Task)
        if assignee_id is not None:
            query = query.filter(Task.assignee_id == assignee_id)
        if creator_id is not None:
            query = query.filter(Task.creator_id == creator_id)
        return query.offset(skip).limit(limit).all()

    @staticmethod
    def create(db: Session, obj_in: TaskCreate, creator_id: int) -> Task:
        db_obj = Task(
            title=obj_in.title,
            description=obj_in.description,
            due_date=obj_in.due_date,
            assignee_id=obj_in.assignee_id,
            creator_id=creator_id,
            status="pending"
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    @staticmethod
    def update(db: Session, db_obj: Task, obj_in: TaskUpdate) -> Task:
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    @staticmethod
    def add_comment(db: Session, task_id: int, user_id: int, content: str) -> Comment:
        db_comment = Comment(
            task_id=task_id,
            user_id=user_id,
            content=content
        )
        db.add(db_comment)
        db.commit()
        db.refresh(db_comment)
        return db_comment

    @staticmethod
    def add_photo(db: Session, task_id: int, user_id: int, file_path: str, description: Optional[str] = None) -> Photo:
        db_photo = Photo(
            task_id=task_id,
            user_id=user_id,
            file_path=file_path,
            description=description
        )
        db.add(db_photo)
        db.commit()
        db.refresh(db_photo)
        return db_photo

task_service = TaskService()
