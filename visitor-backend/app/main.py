from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.config import settings
from app.core.logging import logger
from app.database.base import Base
from app.database.session import SessionLocal, engine
from app.api.v1.api import api_router
import app.models  # Ensure all models are registered with Base metadata
from seed_lookups import seed_lookups


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure tables exist on startup (guarantees local & dev environments run smoothly)
    logger.info("Initializing database schemas...")
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_lookups(db)
    logger.info("Database initialized successfully.")
    yield
    logger.info("Shutting down Swati CRM Visitor API...")


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Dedicated public visitor API for Swati CRM (https://swativisit.swaticrm.com)",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs",
    redoc_url=f"{settings.API_V1_STR}/redoc",
    lifespan=lifespan,
)

# Set CORS middleware
if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.BACKEND_CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error processing {request.method} {request.url.path}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please try again later."},
    )


# Register API v1 routes
app.include_router(api_router, prefix=settings.API_V1_STR)


@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Welcome to Swati CRM Visitor API",
        "docs": f"{settings.API_V1_STR}/docs",
        "status": "operational",
    }
