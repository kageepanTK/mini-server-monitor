
import os
import secrets

from fastapi import Header, HTTPException, status
from app.core.logger import logger


def verify_api_key(
    x_api_key: str | None = Header(default=None)
):
    expected_api_key = os.getenv("COLLECTOR_API_KEY")

    if not expected_api_key:
        raise RuntimeError("COLLECTOR_API_KEY is not configured")

    if (
        not x_api_key
        or not secrets.compare_digest(x_api_key, expected_api_key)
    ):
        logger.warning("Unauthorized metric submission attempt")

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing API key"
        )

    return True
