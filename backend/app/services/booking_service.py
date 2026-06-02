from sqlalchemy.orm import Session

from app.models.booking import BookingInquiry
from app.schemas.booking_schema import BookingInquiryCreate


def create_booking_inquiry(db: Session, payload: BookingInquiryCreate) -> BookingInquiry:
    booking = BookingInquiry(**payload.model_dump())
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


def get_booking_inquiries(db: Session) -> list[BookingInquiry]:
    return db.query(BookingInquiry).order_by(BookingInquiry.id.desc()).all()
