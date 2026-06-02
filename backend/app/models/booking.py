from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class BookingInquiry(Base):
    __tablename__ = "booking_inquiries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    phone: Mapped[str] = mapped_column(String(40), nullable=False)
    email: Mapped[str] = mapped_column(String(120), nullable=False)
    destination: Mapped[str] = mapped_column(String(120), nullable=False)
    travel_date: Mapped[str] = mapped_column(String(20), nullable=False)
    travelers: Mapped[int] = mapped_column(Integer, nullable=False)
    return_date: Mapped[str | None] = mapped_column(String(20), nullable=True)
    pickup_city: Mapped[str | None] = mapped_column(String(80), nullable=True)
    transport_type: Mapped[str | None] = mapped_column(String(40), nullable=True)
    hotel_category: Mapped[str | None] = mapped_column(String(40), nullable=True)
    budget_range: Mapped[str | None] = mapped_column(String(60), nullable=True)
    payment_method: Mapped[str | None] = mapped_column(String(40), nullable=True)
    special_requests: Mapped[str | None] = mapped_column(Text, nullable=True)
    message: Mapped[str | None] = mapped_column(Text, nullable=True)
