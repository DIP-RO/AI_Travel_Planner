from pydantic import BaseModel, Field

from app.schemas.package_schema import PackageOut


class RecommendationRequest(BaseModel):
    message: str = Field(min_length=1, max_length=500)


class RecommendationResponse(BaseModel):
    reply: str
    fallback: bool
    booking_intent: bool = False
    recommendations: list[PackageOut]


class TripPlanRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=800)


class TripPlanDay(BaseModel):
    day: int
    title: str
    activities: list[str]


class TripPlanResponse(BaseModel):
    reply: str
    package: PackageOut | None
    estimated_total: int
    travelers: int
    days: list[TripPlanDay]
    booking_url: str | None
