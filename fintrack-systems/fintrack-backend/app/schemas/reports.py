from pydantic import BaseModel
from typing import List, Optional

class TaskSummaryReport(BaseModel):
    user_id: int
    full_name: str
    pending_count: int
    completed_count: int

class AttendanceSummaryReport(BaseModel):
    user_id: int
    full_name: str
    present_days: int
    late_days: int
    total_hours_logged: float

class DashboardSummary(BaseModel):
    total_users: int
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
    attendance_rate: float  # Percentage of active users checked-in today
    user_task_summaries: List[TaskSummaryReport]
    user_attendance_summaries: List[AttendanceSummaryReport]
