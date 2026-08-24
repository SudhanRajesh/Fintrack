from datetime import datetime, time
from typing import List
from sqlalchemy import and_
from sqlalchemy.orm import Session
from app.models.gps_location import GPSLocation

class GPSService:
    @staticmethod
    def log_location(db: Session, user_id: int, latitude: float, longitude: float) -> GPSLocation:
        db_obj = GPSLocation(
            user_id=user_id,
            latitude=latitude,
            longitude=longitude,
            recorded_at=datetime.now()
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    @staticmethod
    def get_user_history(
        db: Session, 
        user_id: int, 
        date_filter: datetime.date = None, 
        limit: int = 500
    ) -> List[GPSLocation]:
        query = db.query(GPSLocation).filter(GPSLocation.user_id == user_id)
        
        if date_filter:
            start_of_day = datetime.combine(date_filter, time.min)
            end_of_day = datetime.combine(date_filter, time.max)
            query = query.filter(
                and_(
                    GPSLocation.recorded_at >= start_of_day,
                    GPSLocation.recorded_at <= end_of_day
                )
            )
            
        return query.order_by(GPSLocation.recorded_at.desc()).limit(limit).all()

gps_service = GPSService()
