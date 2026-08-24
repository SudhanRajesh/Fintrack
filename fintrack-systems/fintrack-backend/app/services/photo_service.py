from typing import Optional
from fastapi import UploadFile, HTTPException
from sqlalchemy.orm import Session
from app.services.task_service import task_service
from app.utils.file import save_upload
from app.models.photo import Photo

class PhotoService:
    @staticmethod
    def upload_task_photo(
        db: Session, 
        task_id: int, 
        user_id: int, 
        upload_file: UploadFile,
        description: Optional[str] = None
    ) -> Photo:
        """
        Validates task existence, saves the file to local folder, and logs the verification photo in DB.
        """
        task = task_service.get(db, task_id)
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
            
        # Optional: restrict photo upload to assigned user or creator
        if task.assignee_id != user_id and task.creator_id != user_id:
            raise HTTPException(status_code=403, detail="Not authorized to attach photos to this task")

        # Save to disk
        file_path = save_upload(upload_file, subfolder="task_photos")
        
        # Save record
        return task_service.add_photo(
            db, 
            task_id=task_id, 
            user_id=user_id, 
            file_path=file_path, 
            description=description
        )

photo_service = PhotoService()
