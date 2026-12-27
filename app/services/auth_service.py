from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.admin import Admin
from app.core.auth import verify_password, create_access_token


def authenticate_admin(
    db: Session,
    email: str,
    password: str
):
    admin = db.scalar(
        select(Admin).where(Admin.email == email.lower())
    )

    if not admin:
        return None

    if not admin.is_active:
        return None

    if not verify_password(password, admin.hashed_password):
        return None

    access_token = create_access_token({
        "sub": str(admin.id),
        "role": "admin"
    })

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }