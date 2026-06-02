from contextlib import asynccontextmanager
from collections.abc import AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse

from app.core.config import settings
from app.db.database import Base, SessionLocal, engine
from app.db.migrations import run_demo_migrations
from app.models import BookingInquiry, Package
from app.routes import api_router
from app.seeders.package_seeder import seed_packages


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    Base.metadata.create_all(bind=engine)
    run_demo_migrations()
    with SessionLocal() as db:
        seed_packages(db)
    yield


openapi_tags = [
    {"name": "Health", "description": "Backend health check endpoint."},
    {"name": "Packages", "description": "Travel package listing and details."},
    {"name": "Recommendations", "description": "AI-style package recommendation endpoint."},
    {"name": "Bookings", "description": "Booking inquiry submission endpoint."},
]

app = FastAPI(
    title=settings.app_name,
    description="FastAPI backend for Bangladesh travel packages, booking inquiries, and AI-style recommendations.",
    version="1.0.0",
    lifespan=lifespan,
    openapi_tags=openapi_tags,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.frontend_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.api_prefix)


@app.get("/", include_in_schema=False)
def swagger_redirect() -> RedirectResponse:
    return RedirectResponse(url="/docs")
