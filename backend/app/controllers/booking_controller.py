from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.booking import BookingInquiry
from app.schemas.booking_schema import BookingInquiryCreate, BookingInquiryOut
from app.services.booking_service import create_booking_inquiry, get_booking_inquiries

router = APIRouter(prefix="/bookings", tags=["Bookings"])


@router.get("", response_model=list[BookingInquiryOut])
def list_bookings(db: Session = Depends(get_db)) -> list[BookingInquiry]:
    return get_booking_inquiries(db)


@router.post("", response_model=BookingInquiryOut, status_code=201)
def create_booking(payload: BookingInquiryCreate, db: Session = Depends(get_db)) -> BookingInquiry:
    return create_booking_inquiry(db, payload)
