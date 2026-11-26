import re
from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, Field, field_validator

EMAIL_REGEX = r"^[\w\.\+\-]+@[\w\-]+\.[a-zA-Z]{2,}$"
PHONE_REGEX = r"^\+?[0-9\s\-]{7,20}$"


class DemoRequestBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    company_name: str = Field(..., min_length=2, max_length=150)
    email: str = Field(..., max_length=255)
    phone: str = Field(..., min_length=7, max_length=20)
    preferred_date: date = Field(..., description="Requested demo date (YYYY-MM-DD)")
    preferred_time: str = Field(..., min_length=3, max_length=50, description="e.g. 10:00 AM - 12:00 PM IST")
    message: Optional[str] = Field(None, max_length=2000)

    @field_validator("email")
    def validate_email(cls, v: str) -> str:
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


class DemoRequestCreate(DemoRequestBase):
    pass


class DemoRequestUpdate(BaseModel):
    status: str = Field(..., description="Status: pending, scheduled, completed, cancelled")

    @field_validator("status")
    def validate_status(cls, v: str) -> str:
        valid_statuses = {"pending", "scheduled", "completed", "cancelled"}
        v = v.strip().lower()
        if v not in valid_statuses:
            raise ValueError(f"Status must be one of: {', '.join(valid_statuses)}")
        return v


class DemoRequestResponse(DemoRequestBase):
    id: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
