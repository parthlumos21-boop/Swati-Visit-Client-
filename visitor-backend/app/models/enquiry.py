import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime
from app.database.base import Base


def utc_now():
    return datetime.now(timezone.utc)


class VisitorEnquiry(Base):
    __tablename__ = "visitor_enquiries"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    full_name = Column(String(100), nullable=False, index=True)
    company_name = Column(String(150), nullable=True)
    email = Column(String(255), nullable=True, index=True)
    phone = Column(String(20), nullable=False)
    subject = Column(String(200), nullable=False, default="Guest Registration")
    message = Column(Text, nullable=False, default="")
    status = Column(String(30), nullable=False, default="new")
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)
