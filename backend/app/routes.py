from fastapi import APIRouter

from app.controllers import booking_controller, health_controller, package_controller, recommendation_controller

api_router = APIRouter()
api_router.include_router(health_controller.router)
api_router.include_router(package_controller.router)
api_router.include_router(recommendation_controller.router)
api_router.include_router(booking_controller.router)
