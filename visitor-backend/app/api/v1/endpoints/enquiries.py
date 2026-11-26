from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.enquiry import EnquiryCreate, EnquiryUpdate, EnquiryResponse
from app.services.enquiry_service import EnquiryService
from app.core.security import verify_admin_key

router = APIRouter()


@router.post("/enquiries", response_model=EnquiryResponse, status_code=status.HTTP_201_CREATED, summary="Submit visitor enquiry")
def create_enquiry(enquiry_in: EnquiryCreate, db: Session = Depends(get_db)):
    return EnquiryService.create_enquiry(db, enquiry_in)


@router.get("/admin/enquiries", response_model=List[EnquiryResponse], summary="List visitor enquiries (Admin only)")
def list_enquiries(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    status_filter: Optional[str] = Query(None, alias="status"),
    db: Session = Depends(get_db),
    authorized: bool = Depends(verify_admin_key),
):
    return EnquiryService.get_enquiries(db, skip=skip, limit=limit, status=status_filter)


@router.get("/admin/enquiries/{enquiry_id}", response_model=EnquiryResponse, summary="Get single enquiry (Admin only)")
def get_enquiry(
    enquiry_id: str,
    db: Session = Depends(get_db),
    authorized: bool = Depends(verify_admin_key),
):
    enquiry = EnquiryService.get_enquiry_by_id(db, enquiry_id)
    if not enquiry:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    return enquiry


@router.patch("/admin/enquiries/{enquiry_id}", response_model=EnquiryResponse, summary="Update enquiry status (Admin only)")
def update_enquiry_status(
    enquiry_id: str,
    update_in: EnquiryUpdate,
    db: Session = Depends(get_db),
    authorized: bool = Depends(verify_admin_key),
):
    enquiry = EnquiryService.update_enquiry_status(db, enquiry_id, update_in)
    if not enquiry:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    return enquiry
