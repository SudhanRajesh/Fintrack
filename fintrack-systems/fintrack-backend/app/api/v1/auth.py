from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core import security
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.services.auth_service import auth_service
from app.services.user_service import user_service
from app.schemas.auth import Token
from app.schemas.user import User, UserCreate

router = APIRouter()

@router.post("/login", response_model=Token)
def login(
    db: Session = Depends(get_db), 
    form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    """
    OAuth2 compatible token login, get an access token for future requests.
    """
    user = auth_service.authenticate(db, email=form_data.username, password=form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Incorrect email or password"
        )
    elif not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Inactive user"
        )
        
    return Token(
        access_token=security.create_access_token(subject=user.id),
        token_type="bearer"
    )

@router.post("/register", response_model=User, status_code=status.HTTP_201_CREATED)
def register(
    user_in: UserCreate, 
    db: Session = Depends(get_db)
) -> Any:
    """
    Register a new user account.
    """
    existing = user_service.get_by_email(db, email=user_in.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email already exists"
        )
    return user_service.create(db, obj_in=user_in)

@router.get("/me", response_model=User)
def get_current_user_profile(
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Get profile information for the currently logged in user.
    """
    return current_user
