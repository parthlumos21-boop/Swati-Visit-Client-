from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.demo_request import DemoRequestCreate, DemoRequestUpdate, DemoRequestResponse
from app.services.demo_service import DemoService
from app.core.security import verify_admin_key

router = APIRouter()


@router.post("/demo-requests", response_model=DemoRequestResponse, status_code=status.HTTP_201_CREATED, summary="Request a CRM demo")
def request_demo(demo_in: DemoRequestCreate, db: Session = Depends(get_db)):
    return DemoService.create_demo_request(db, demo_in)


@router.get("/admin/demo-requests", response_model=List[DemoRequestResponse], summary="List demo requests (Admin only)")
def list_demo_requests(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    status_filter: Optional[str] = Query(None, alias="status"),
    db: Session = Depends(get_db),
    authorized: bool = Depends(verify_admin_key),
):
    return DemoService.get_demo_requests(db, skip=skip, limit=limit, status=status_filter)


@router.patch("/admin/demo-requests/{demo_id}", response_model=DemoRequestResponse, summary="Update demo request status (Admin only)")
def update_demo_status(
    demo_id: str,
    update_in: DemoRequestUpdate,
    db: Session = Depends(get_db),
    authorized: bool = Depends(verify_admin_key),
):
    demo = DemoService.update_demo_status(db, demo_id, update_in)
    if not demo:
        raise HTTPException(status_code=404, detail="Demo request not found")
    return demo
