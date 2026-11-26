from fastapi import Header, HTTPException, status
from app.core.config import settings


def verify_admin_key(x_admin_key: str = Header(..., alias="X-Admin-Key")):
    """
    Validates X-Admin-Key header for administrative endpoints.
    Protects /admin/* routes from unauthorized access.
    """
    if x_admin_key != settings.ADMIN_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing administrative authorization credentials",
        )
    return True
