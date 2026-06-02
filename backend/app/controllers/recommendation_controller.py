from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.recommendation_schema import (
    RecommendationRequest,
    RecommendationResponse,
    TripPlanRequest,
    TripPlanResponse,
)
from app.services.recommendation_service import create_recommendation_response, create_trip_plan_response

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])


@router.post("", response_model=RecommendationResponse)
async def create_recommendation(
    payload: RecommendationRequest,
    db: Session = Depends(get_db),
) -> RecommendationResponse:
    return await create_recommendation_response(db, payload.message)


@router.post("/trip-plan", response_model=TripPlanResponse)
async def create_trip_plan(
    payload: TripPlanRequest,
    db: Session = Depends(get_db),
) -> TripPlanResponse:
    return await create_trip_plan_response(db, payload.prompt)
