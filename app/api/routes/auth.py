from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.dependencies import get_db
from app.schemas.auth import AdminLoginRequest, TokenResponse
from app.services.auth_service import authenticate_admin
from app.core.dependencies import get_current_admin
from app.schemas.auth import AdminResponse
from app.models.admin import Admin


router = APIRouter(
    prefix="/api/v1/auth",
    tags=["Authentication"]
)


@router.get(
    "/me",
    response_model=AdminResponse
)
def get_admin_profile(
    current_admin: Admin = Depends(get_current_admin)
):
     return current_admin



@router.post(
    "/login",
    response_model=TokenResponse
)
def admin_login(
    credentials: AdminLoginRequest,
    db: Session = Depends(get_db)
):
    result = authenticate_admin(
        db,
        credentials.email,
        credentials.password
    )

    if not result:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    return result