from datetime import datetime, time
from typing import Optional, List
from sqlalchemy import and_
from sqlalchemy.orm import Session
from app.models.attendance import Attendance

class AttendanceService:
    @staticmethod
    def get_today_record(db: Session, user_id: int) -> Optional[Attendance]:
        """
        Retrieves today's attendance record for a user.
        """
        today = datetime.now().date()
        start_of_day = datetime.combine(today, time.min)
        end_of_day = datetime.combine(today, time.max)
        
        return db.query(Attendance).filter(
            and_(
                Attendance.user_id == user_id,
                Attendance.check_in >= start_of_day,
                Attendance.check_in <= end_of_day
            )
        ).first()

    @staticmethod
    def check_in(db: Session, user_id: int, lat: Optional[float] = None, lon: Optional[float] = None) -> Attendance:
        """
        Registers user check-in. Raises ValueError if already checked in today.
        """
        existing = AttendanceService.get_today_record(db, user_id)
        if existing:
            raise ValueError("Already checked in today")

        db_obj = Attendance(
            user_id=user_id,
            check_in=datetime.now(),
            check_in_latitude=lat,
            check_in_longitude=lon,
            status="present"
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    @staticmethod
    def check_out(db: Session, user_id: int, lat: Optional[float] = None, lon: Optional[float] = None) -> Attendance:
        """
        Registers user check-out. Raises ValueError if no active check-in today or already checked out.
        """
        record = AttendanceService.get_today_record(db, user_id)
        if not record:
            raise ValueError("No check-in record found for today. Check in first.")
        if record.check_out:
            raise ValueError("Already checked out today")

        record.check_out = datetime.now()
        record.check_out_latitude = lat
        record.check_out_longitude = lon
        
        db.add(record)
        db.commit()
        db.refresh(record)
        return record

    @staticmethod
    def get_user_records(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[Attendance]:
        return db.query(Attendance).filter(
            Attendance.user_id == user_id
        ).order_by(Attendance.check_in.desc()).offset(skip).limit(limit).all()

    @staticmethod
    def get_all_records(db: Session, skip: int = 0, limit: int = 100) -> List[Attendance]:
        return db.query(Attendance).order_by(Attendance.check_in.desc()).offset(skip).limit(limit).all()

attendance_service = AttendanceService()
