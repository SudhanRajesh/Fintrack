from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.services.report_service import report_service
from app.schemas.reports import DashboardSummary
from app.models.user import User as UserModel

router = APIRouter()

@router.get("/dashboard", response_model=DashboardSummary)
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
) -> Any:
    """
    Get dashboard summary statistics. Admins and supervisors only.
    """
    if not current_user.is_superuser and current_user.role != "supervisor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view reporting dashboards"
        )
    return report_service.get_dashboard_summary(db)
