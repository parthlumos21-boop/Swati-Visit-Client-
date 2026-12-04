from fastapi import APIRouter
from app.api.v1.endpoints import health, enquiries, demo, contact
from app.api.v1.endpoints.lookups import (
    account_sources_router,
    industry_types_router,
)

api_router = APIRouter()

api_router.include_router(health.router, tags=["Health"])
api_router.include_router(enquiries.router, tags=["Visitor Enquiries"])
api_router.include_router(demo.router, tags=["Demo Requests"])
api_router.include_router(contact.router, tags=["Contact Us"])
api_router.include_router(industry_types_router, prefix="/industry-types")
api_router.include_router(account_sources_router, prefix="/account-sources")
