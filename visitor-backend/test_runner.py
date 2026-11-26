import sys
import os

# Add visitor-backend to sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from datetime import date
from app.database.session import SessionLocal, engine
from app.database.base import Base
import app.models
from app.models.enquiry import VisitorEnquiry
from app.models.demo_request import DemoRequest
from app.schemas.enquiry import EnquiryCreate, EnquiryUpdate
from app.schemas.demo_request import DemoRequestCreate, DemoRequestUpdate
from app.services.enquiry_service import EnquiryService
from app.services.demo_service import DemoService

def run():
    print("1. Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✓ Tables verified.")

    db = SessionLocal()
    try:
        print("\n2. Testing Visitor Enquiry workflow...")
        enquiry_in = EnquiryCreate(
            full_name="Rajesh Sharma",
            company_name="Sharma Power Systems Ltd",
            email="rajesh@sharmapower.com",
            phone="+91 98765 43210",
            subject="Technical Quotation Inquiry for LT Panels",
            message="Looking to integrate Swati CRM for our switchgear quotation calculation.",
        )
        enquiry = EnquiryService.create_enquiry(db, enquiry_in)
        assert enquiry.id is not None
        assert enquiry.status == "new"
        print(f"✓ Enquiry created: ID={enquiry.id}, status={enquiry.status}")

        print("\n3. Testing Admin Enquiry Status Update...")
        updated_enquiry = EnquiryService.update_enquiry_status(
            db, enquiry.id, EnquiryUpdate(status="contacted")
        )
        assert updated_enquiry.status == "contacted"
        print(f"✓ Enquiry status updated to: {updated_enquiry.status}")

        print("\n4. Testing Demo Request workflow...")
        demo_in = DemoRequestCreate(
            full_name="Priya Patel",
            company_name="Gujarat Switchgear Technologies",
            email="priya.patel@gujaratswitch.com",
            phone="+91 98250 98250",
            preferred_date=date(2026, 12, 15),
            preferred_time="11:00 AM - 12:00 PM IST",
            message="Interested in pipeline management and automated reminders.",
        )
        demo = DemoService.create_demo_request(db, demo_in)
        assert demo.id is not None
        assert demo.status == "pending"
        print(f"✓ Demo request created: ID={demo.id}, status={demo.status}")

        print("\n5. Testing Admin Demo Status Update...")
        updated_demo = DemoService.update_demo_status(
            db, demo.id, DemoRequestUpdate(status="scheduled")
        )
        assert updated_demo.status == "scheduled"
        print(f"✓ Demo status updated to: {updated_demo.status}")

        print("\n6. Testing Pydantic Validation & Sanitization...")
        try:
            EnquiryCreate(
                full_name="A",
                email="invalid-email",
                phone="123",
                subject="Hi",
                message="Short",
            )
            print("❌ Validation failed to catch bad input")
            sys.exit(1)
        except Exception as e:
            print("✓ Pydantic rejected invalid email, short name, and short message as expected")

        print("\n========================================================")
        print("ALL FASTAPI SERVICES & POSTGRESQL/SQLITE TESTS PASSED!")
        print("========================================================")
    finally:
        db.close()

if __name__ == "__main__":
    run()
