
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session

from app.database.dependencies import get_db
from app.schemas.metric import MetricCreate, MetricResponse
from app.core.security import verify_api_key
from app.core.dependencies import get_current_admin
from app.models.admin import Admin
import os
from app.services.metric_service import get_aggregated_metric_history

from datetime import datetime, timezone

from app.schemas.metric import ServerStatusResponse
from app.services.metric_service import (
    create_metric,
    get_metrics as fetch_metrics,
    get_latest_metrics_per_server
)

router = APIRouter(
    prefix="/api/v1/metrics",
    tags=["Metrics"]
)


# Collector submits metrics using API key
@router.post(
    "",
    response_model=MetricResponse,
    status_code=201
)
def create_metrics(
    metrics: MetricCreate,
    db: Session = Depends(get_db),
    authenticated: bool = Depends(verify_api_key)
):
    return create_metric(db, metrics)


# Admin retrieves metric history using JWT
@router.get("")
def read_metrics(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    min_cpu: float | None = Query(default=None, ge=0, le=100),
    server_id: str | None = Query(default=None),
    db: Session = Depends(get_db),
    hours: int | None = Query(
    default=None,
    ge=1,
    le=720
    ),
    current_admin: Admin = Depends(get_current_admin)
    
):
    total_records, metrics = fetch_metrics(
        db=db,
        skip=skip,
        limit=limit,
        min_cpu=min_cpu,
        server_id=server_id,
        hours=hours
        )

    return {
        "skip": skip,
        "limit": limit,
        "hours": hours,
        "min_cpu": min_cpu,
        "server_id": server_id,
        "total_records": total_records,
        "data": metrics
    }


# Admin retrieves the latest metric for each server
@router.get(
    "/latest-by-server",
    response_model=list[ServerStatusResponse]
)
def read_latest_metrics_per_server(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    metrics = get_latest_metrics_per_server(db)

    offline_timeout = int(
        os.getenv("SERVER_OFFLINE_TIMEOUT_SECONDS", "60")
    )

    now = datetime.now(timezone.utc)

    result = []

    for metric in metrics:
        last_seen = metric.created_at

        # PostgreSQL may return a naive datetime because
        # the existing column uses DateTime without timezone=True.
        if last_seen.tzinfo is None:
            last_seen = last_seen.replace(tzinfo=timezone.utc)

        age_seconds = max(
            0,
            int((now - last_seen).total_seconds())
        )

        status = (
            "ONLINE"
            if age_seconds <= offline_timeout
            else "OFFLINE"
        )

        result.append({
            "id": metric.id,
            "server_id": metric.server_id,
            "hostname": metric.hostname,
            "cpu_usage": metric.cpu_usage,
            "memory_usage": metric.memory_usage,
            "disk_usage": metric.disk_usage,
            "created_at": metric.created_at,
            "status": status,
            "last_seen_seconds": age_seconds
        })

    return result

@router.get("/history")
def read_aggregated_metric_history(
    hours: int = Query(...),
    server_id: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    if hours not in {1, 6, 24, 168, 720}:
        raise HTTPException(
            status_code=400,
            detail="Hours must be 1, 6, 24, 168 or 720"
        )

    data = get_aggregated_metric_history(
        db=db,
        hours=hours,
        server_id=server_id
    )

    return {
        "hours": hours,
        "server_id": server_id,
        "total_buckets": len(data),
        "data": data
    }