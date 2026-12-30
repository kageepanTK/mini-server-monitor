
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database.dependencies import get_db
from app.schemas.alert import AlertResponse, AlertListResponse
from app.services.alert_query_service import (
    get_alerts,
    get_alert_by_id
)
from app.core.dependencies import get_current_admin
from app.models.admin import Admin

router = APIRouter(
    prefix="/api/v1/alerts",
    tags=["Alerts"]
)


@router.get("", response_model=AlertListResponse)
def read_alerts(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    status: str | None = Query(default=None),
    server_id: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    if status is not None and status.upper() not in {
        "ACTIVE",
        "RESOLVED"
    }:
        raise HTTPException(
            status_code=400,
            detail="Status must be ACTIVE or RESOLVED"
        )

    total_records, alerts = get_alerts(
        db=db,
        skip=skip,
        limit=limit,
        status=status,
        server_id=server_id
    )

    return {
        "skip": skip,
        "limit": limit,
        "total_records": total_records,
        "data": alerts
    }


@router.get("/active", response_model=list[AlertResponse])
def read_active_alerts(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    _, alerts = get_alerts(
        db=db,
        skip=0,
        limit=100,
        status="ACTIVE"
    )

    return alerts


@router.get("/{alert_id}", response_model=AlertResponse)
def read_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    alert = get_alert_by_id(db, alert_id)

    if alert is None:
        raise HTTPException(
            status_code=404,
            detail="Alert not found"
        )

    return alert
