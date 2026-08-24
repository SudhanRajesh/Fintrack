from sqlalchemy import Column, DateTime, Integer, JSON, String, func
from app.core.database import Base


class DashboardCampaign(Base):
    __tablename__ = "dashboard_campaigns"

    id = Column(String, primary_key=True)
    name = Column(String, unique=True, nullable=False, index=True)
    status = Column(String, nullable=False, default="Active")
    efficiency = Column(Integer, nullable=False, default=0)
    description = Column(String, nullable=False, default="")
    created_at = Column(String, nullable=False)


class DashboardUser(Base):
    __tablename__ = "dashboard_users"

    id = Column(String, primary_key=True)
    employee_id = Column(String, unique=True, nullable=False, index=True)
    campaign = Column(String, nullable=False, index=True)
    name = Column(String, nullable=False)
    is_active = Column(Integer, nullable=False, default=1)
    payload = Column(JSON, nullable=False)


class DashboardTask(Base):
    __tablename__ = "dashboard_tasks"

    id = Column(String, primary_key=True)
    assigned_user = Column(String, nullable=False, index=True)
    campaign = Column(String, nullable=False, index=True)
    due_date = Column(String, nullable=False, index=True)
    status = Column(String, nullable=False, index=True)
    payload = Column(JSON, nullable=False)


class DashboardOperationalLog(Base):
    __tablename__ = "dashboard_operational_logs"

    id = Column(String, primary_key=True)
    user_id = Column(String, nullable=False, index=True)
    campaign = Column(String, nullable=False, index=True)
    date_time = Column(String, nullable=False, index=True)
    status = Column(String, nullable=False, index=True)
    payload = Column(JSON, nullable=False)


class DashboardActivity(Base):
    __tablename__ = "dashboard_activity"

    id = Column(String, primary_key=True)
    time_ago = Column(String, nullable=False)
    payload = Column(JSON, nullable=False)


class DashboardAttendance(Base):
    __tablename__ = "dashboard_attendance"

    employee_id = Column(String, primary_key=True)
    check_in_at = Column(String, nullable=True)
    check_out_at = Column(String, nullable=True)
    check_in_latitude = Column(String, nullable=True)
    check_in_longitude = Column(String, nullable=True)
    check_out_latitude = Column(String, nullable=True)
    check_out_longitude = Column(String, nullable=True)
    login_location = Column(String, nullable=True)
    logout_location = Column(String, nullable=True)
