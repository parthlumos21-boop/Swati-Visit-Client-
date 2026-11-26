import sys
from typing import List, Optional
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.models.enquiry import VisitorEnquiry
from app.schemas.enquiry import EnquiryCreate, EnquiryUpdate
from app.core.logging import logger


class EnquiryService:
    @staticmethod
    def create_enquiry(db: Session, enquiry_in: EnquiryCreate) -> VisitorEnquiry:
        enquiry = VisitorEnquiry(
            full_name=enquiry_in.full_name,
            company_name=enquiry_in.company_name,
            email=enquiry_in.email,
            phone=enquiry_in.phone,
            subject=enquiry_in.subject or "Guest Registration",
            message=enquiry_in.message or "",
            status="new",
        )
        db.add(enquiry)
        db.commit()
        db.refresh(enquiry)

        # Print structured terminal logs in PowerShell
        timestamp_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
        print("\n" + "=" * 70, flush=True)
        print(">>> [NEW GUEST ENTRY LOG] - Swati Visitor Management", flush=True)
        print("=" * 70, flush=True)
        print(f"  Entry ID     : {enquiry.id}", flush=True)
        print(f"  Guest Name   : {enquiry.full_name}", flush=True)
        print(f"  Mobile       : {enquiry.phone}", flush=True)
        print(f"  Email        : {enquiry.email or 'N/A'}", flush=True)
        print(f"  Association  : {enquiry.company_name or 'Not specified'}", flush=True)
        print(f"  Subject      : {enquiry.subject}", flush=True)
        print(f"  Timestamp    : {timestamp_str}", flush=True)
        print("-" * 70, flush=True)
        print("  Details / Feedback:", flush=True)
        for line in (enquiry.message or "").splitlines():
            print(f"    {line}", flush=True)
        print("=" * 70 + "\n", flush=True)

        logger.info(f"Created new visitor enquiry ID={enquiry.id} for {enquiry.full_name}")
        return enquiry

    @staticmethod
    def get_enquiries(db: Session, skip: int = 0, limit: int = 50, status: Optional[str] = None) -> List[VisitorEnquiry]:
        query = db.query(VisitorEnquiry)
        if status:
            query = query.filter(VisitorEnquiry.status == status)
        return query.order_by(VisitorEnquiry.created_at.desc()).offset(skip).limit(limit).all()

    @staticmethod
    def get_enquiry_by_id(db: Session, enquiry_id: str) -> Optional[VisitorEnquiry]:
        return db.query(VisitorEnquiry).filter(VisitorEnquiry.id == enquiry_id).first()

    @staticmethod
    def update_enquiry_status(db: Session, enquiry_id: str, update_in: EnquiryUpdate) -> Optional[VisitorEnquiry]:
        enquiry = db.query(VisitorEnquiry).filter(VisitorEnquiry.id == enquiry_id).first()
        if not enquiry:
            return None
        enquiry.status = update_in.status
        db.commit()
        db.refresh(enquiry)
        logger.info(f"Updated enquiry ID={enquiry.id} status to {enquiry.status}")
        return enquiry
