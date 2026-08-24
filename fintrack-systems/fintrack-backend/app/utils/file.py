import os
import shutil
from uuid import uuid4
from fastapi import UploadFile
from app.core.config import settings

def save_upload(upload_file: UploadFile, subfolder: str = "task_photos") -> str:
    """
    Saves an uploaded file to the configured upload directory under a specific subfolder.
    Generates a unique name to prevent naming collisions.
    Returns the relative path to the saved file.
    """
    target_dir = os.path.join(settings.UPLOAD_DIR, subfolder)
    os.makedirs(target_dir, exist_ok=True)
    
    # Get extension
    _, ext = os.path.splitext(upload_file.filename)
    unique_filename = f"{uuid4()}{ext}"
    
    file_path = os.path.join(target_dir, unique_filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(upload_file.file, buffer)
        
    # Return normalized relative path
    relative_path = os.path.join(settings.UPLOAD_DIR, subfolder, unique_filename)
    return relative_path.replace("\\", "/")
