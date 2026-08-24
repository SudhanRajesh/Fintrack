from datetime import datetime, time
from sqlalchemy import func, and_
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.task import Task
from app.models.attendance import Attendance
from app.schemas.reports import DashboardSummary, TaskSummaryReport, AttendanceSummaryReport

class ReportService:
    @staticmethod
    def get_dashboard_summary(db: Session) -> DashboardSummary:
        """
        Aggregate key operational metrics for reporting dashboards.
        """
        total_users = db.query(func.count(User.id)).filter(User.is_active == True).scalar() or 0
        total_tasks = db.query(func.count(Task.id)).scalar() or 0
        completed_tasks = db.query(func.count(Task.id)).filter(Task.status == "completed").scalar() or 0
        pending_tasks = db.query(func.count(Task.id)).filter(Task.status == "pending").scalar() or 0
        
        # Calculate today's attendance rate
        today = datetime.now().date()
        start_of_day = datetime.combine(today, time.min)
        end_of_day = datetime.combine(today, time.max)
        
        checked_in_today = db.query(func.count(func.distinct(Attendance.user_id))).filter(
            and_(
                Attendance.check_in >= start_of_day,
                Attendance.check_in <= end_of_day
            )
        ).scalar() or 0
        
        attendance_rate = (checked_in_today / total_users * 100.0) if total_users > 0 else 0.0
        
        # Aggregated Task list by assignee
        task_summaries = []
        users = db.query(User).filter(User.is_active == True).all()
        
        for user in users:
            pending = db.query(func.count(Task.id)).filter(
                and_(Task.assignee_id == user.id, Task.status == "pending")
            ).scalar() or 0
            
            completed = db.query(func.count(Task.id)).filter(
                and_(Task.assignee_id == user.id, Task.status == "completed")
            ).scalar() or 0
            
            task_summaries.append(
                TaskSummaryReport(
                    user_id=user.id,
                    full_name=user.full_name or user.email,
                    pending_count=pending,
                    completed_count=completed
                )
            )

        # Aggregated Attendance list by user
        attendance_summaries = []
        for user in users:
            records = db.query(Attendance).filter(Attendance.user_id == user.id).all()
            
            present_days = len(records)
            late_days = sum(1 for r in records if r.status == "late")
            
            total_hours = 0.0
            for record in records:
                if record.check_out:
                    delta = record.check_out - record.check_in
                    total_hours += delta.total_seconds() / 3600.0
                    
            attendance_summaries.append(
                AttendanceSummaryReport(
                    user_id=user.id,
                    full_name=user.full_name or user.email,
                    present_days=present_days,
                    late_days=late_days,
                    total_hours_logged=round(total_hours, 2)
                )
            )

        return DashboardSummary(
            total_users=total_users,
            total_tasks=total_tasks,
            completed_tasks=completed_tasks,
            pending_tasks=pending_tasks,
            attendance_rate=round(attendance_rate, 2),
            user_task_summaries=task_summaries,
            user_attendance_summaries=attendance_summaries
        )

report_service = ReportService()
