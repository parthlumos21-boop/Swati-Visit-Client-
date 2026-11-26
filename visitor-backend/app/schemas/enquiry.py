import re
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, field_validator


EMAIL_REGEX = r"^[\w\.\+\-]+@[\w\-]+\.[a-zA-Z]{2,}$"
PHONE_REGEX = r"^\+?[0-9\s\-]{7,20}$"


class EnquiryBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100, description="Customer / Guest Name")
    company_name: Optional[str] = Field(None, max_length=150, description="Company or Association")
    email: Optional[str] = Field(None, max_length=255, description="Email Address (Optional)")
    phone: str = Field(..., min_length=7, max_length=20, description="Mobile Number")
    subject: Optional[str] = Field("Guest Registration", max_length=200, description="Relationship / Subject")
    message: Optional[str] = Field("", max_length=4000, description="Interests, Feedback & Remarks")

    @field_validator("email")
    def validate_email(cls, v: Optional[str]) -> Optional[str]:
        if not v or not v.strip():
            return None
        v = v.strip().lower()
        if not re.match(EMAIL_REGEX, v):
            raise ValueError("Invalid email address format")
        return v

    @field_validator("phone")
    def validate_phone(cls, v: str) -> str:
        v = v.strip()
        if not re.match(PHONE_REGEX, v):
            raise ValueError("Invalid phone number format")
        return v


class EnquiryCreate(EnquiryBase):
    pass


class EnquiryUpdate(BaseModel):
    status: str = Field(..., description="Status: new, reviewed, contacted, closed")

    @field_validator("status")
    def validate_status(cls, v: str) -> str:
        valid_statuses = {"new", "reviewed", "contacted", "closed"}
        v = v.strip().lower()
        if v not in valid_statuses:
            raise ValueError(f"Status must be one of: {', '.join(valid_statuses)}")
        return v


class EnquiryResponse(EnquiryBase):
    id: str
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
