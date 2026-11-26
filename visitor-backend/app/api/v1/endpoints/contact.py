from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.enquiry import EnquiryCreate, EnquiryResponse
from app.services.enquiry_service import EnquiryService

router = APIRouter()


@router.post("/contact", response_model=EnquiryResponse, status_code=status.HTTP_201_CREATED, summary="Quick contact message submission")
def submit_contact(contact_in: EnquiryCreate, db: Session = Depends(get_db)):
    # Contact form maps directly to visitor enquiry workflow
    return EnquiryService.create_enquiry(db, contact_in)
