from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.demo_request import DemoRequest
from app.schemas.demo_request import DemoRequestCreate, DemoRequestUpdate
from app.core.logging import logger


class DemoService:
    @staticmethod
    def create_demo_request(db: Session, demo_in: DemoRequestCreate) -> DemoRequest:
        demo_req = DemoRequest(
            full_name=demo_in.full_name,
            company_name=demo_in.company_name,
            email=demo_in.email,
            phone=demo_in.phone,
            preferred_date=demo_in.preferred_date,
            preferred_time=demo_in.preferred_time,
            message=demo_in.message,
            status="pending",
        )
        db.add(demo_req)
        db.commit()
        db.refresh(demo_req)

        # Print structured terminal logs in PowerShell
        print("\n" + "=" * 70, flush=True)
        print(">>> [NEW VISIT / WALKTHROUGH REQUEST LOG] - Swati Visitor", flush=True)
        print("=" * 70, flush=True)
        print(f"  Request ID   : {demo_req.id}", flush=True)
        print(f"  Contact Name : {demo_req.full_name}", flush=True)
        print(f"  Company      : {demo_req.company_name}", flush=True)
        print(f"  Mobile       : {demo_req.phone}", flush=True)
        print(f"  Email        : {demo_req.email}", flush=True)
        print(f"  Date & Time  : {demo_req.preferred_date} @ {demo_req.preferred_time}", flush=True)
        print("-" * 70, flush=True)
        print("  Notes / Focus Area:", flush=True)
        for line in (demo_req.message or "").splitlines():
            print(f"    {line}", flush=True)
        print("=" * 70 + "\n", flush=True)

        logger.info(f"Created new demo request ID={demo_req.id} from {demo_req.company_name} ({demo_req.email})")
        return demo_req

    @staticmethod
    def get_demo_requests(db: Session, skip: int = 0, limit: int = 50, status: Optional[str] = None) -> List[DemoRequest]:
        query = db.query(DemoRequest)
        if status:
            query = query.filter(DemoRequest.status == status)
        return query.order_by(DemoRequest.created_at.desc()).offset(skip).limit(limit).all()

    @staticmethod
    def get_demo_by_id(db: Session, demo_id: str) -> Optional[DemoRequest]:
        return db.query(DemoRequest).filter(DemoRequest.id == demo_id).first()

    @staticmethod
    def update_demo_status(db: Session, demo_id: str, update_in: DemoRequestUpdate) -> Optional[DemoRequest]:
        demo = db.query(DemoRequest).filter(DemoRequest.id == demo_id).first()
        if not demo:
            return None
        demo.status = update_in.status
        db.commit()
        db.refresh(demo)
        logger.info(f"Updated demo ID={demo.id} status to {demo.status}")
        return demo
