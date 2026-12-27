
import jwt

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.database.dependencies import get_db
from app.models.admin import Admin
from app.core.auth import SECRET_KEY, ALGORITHM


bearer_scheme = HTTPBearer(auto_error=False)


def get_current_admin(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db)
) -> Admin:

    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired authentication token",
        headers={"WWW-Authenticate": "Bearer"}
    )

    if credentials is None:
        raise unauthorized

    try:
        payload = jwt.decode(
            credentials.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        admin_id = int(payload.get("sub"))

        if payload.get("role") != "admin":
            raise unauthorized

    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise unauthorized

    admin = db.get(Admin, admin_id)

    if admin is None or not admin.is_active:
        raise unauthorized

    return admin
