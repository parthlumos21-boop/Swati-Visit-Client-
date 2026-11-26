from fastapi import APIRouter
from app.api.v1.endpoints import health, enquiries, demo, contact

api_router = APIRouter()

api_router.include_router(health.router, tags=["Health"])
api_router.include_router(enquiries.router, tags=["Visitor Enquiries"])
api_router.include_router(demo.router, tags=["Demo Requests"])
api_router.include_router(contact.router, tags=["Contact Us"])
