from pydantic import BaseModel, ConfigDict, EmailStr, Field


class BookingInquiryCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=6, max_length=40)
    email: EmailStr
    destination: str = Field(min_length=1, max_length=120)
    travel_date: str = Field(min_length=1, max_length=20)
    travelers: int = Field(ge=1, le=50)
    return_date: str | None = Field(default=None, max_length=20)
    pickup_city: str | None = Field(default=None, max_length=80)
    transport_type: str | None = Field(default=None, max_length=40)
    hotel_category: str | None = Field(default=None, max_length=40)
    budget_range: str | None = Field(default=None, max_length=60)
    payment_method: str | None = Field(default=None, max_length=40)
    special_requests: str | None = Field(default=None, max_length=1000)
    message: str | None = Field(default=None, max_length=1000)


class BookingInquiryOut(BookingInquiryCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
