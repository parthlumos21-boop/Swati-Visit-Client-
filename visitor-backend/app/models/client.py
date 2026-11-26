import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Integer, Date, DateTime
from app.database.base import Base


def utc_now():
    return datetime.now(timezone.utc)


class Client(Base):
    __tablename__ = "clients"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    client_name = Column(String(150), nullable=False, index=True)
    mobile = Column(String(30), nullable=False, index=True)
    email = Column(String(255), nullable=True)
    event_date = Column(Date, nullable=False, index=True)
    relationship = Column(String(100), nullable=False)
    interests = Column(Text, nullable=True)
    visit_rating = Column(Integer, default=5, nullable=False)
    staff_rating = Column(Integer, default=5, nullable=False)
    comments = Column(Text, nullable=True)
    pass_number = Column(String(50), unique=True, nullable=False)
    status = Column(String(30), nullable=False, default="registered")
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)
