from typing import Optional
from sqlalchemy.orm import Session
from app.core import security
from app.services.user_service import user_service
from app.models.user import User

class AuthService:
    @staticmethod
    def authenticate(db: Session, email: str, password: str) -> Optional[User]:
        """
        Authenticate a user by email and password.
        Returns the User object if valid, otherwise None.
        """
        user = user_service.get_by_email(db, email=email)
        if not user:
            return None
        if not security.verify_password(password, user.hashed_password):
            return None
        return user

auth_service = AuthService()
