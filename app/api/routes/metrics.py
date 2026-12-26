
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.dependencies import get_db
from app.models.metric import ServerMetric
from app.schemas.metric import MetricCreate, MetricResponse
from app.core.security import verify_api_key
from app.services.metric_service import (
    create_metric,
    get_metrics as fetch_metrics,
    get_latest_metrics_per_server
)

router = APIRouter(
    prefix="/api/v1/metrics",
    tags=["Metrics"]
)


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





@router.get("")
def read_metrics(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    min_cpu: float | None = Query(default=None, ge=0, le=100),
    server_id: str | None = Query(default=None),
    db: Session = Depends(get_db),
    authenticated: bool = Depends(verify_api_key)
):
    total_records, metrics = fetch_metrics(
        db=db,
        skip=skip,
        limit=limit,
        min_cpu=min_cpu,
        server_id=server_id
    )

    return {
        "skip": skip,
        "limit": limit,
        "min_cpu": min_cpu,
        "server_id": server_id,
        "total_records": total_records,
        "data": metrics
    }


@router.get(
    "/latest-by-server",
    response_model=list[MetricResponse]
)
def read_latest_metrics_per_server(
    db: Session = Depends(get_db),
    authenticated: bool = Depends(verify_api_key)
):
    return get_latest_metrics_per_server(db)

@router.get("/latest-by-server",response_model=list[MetricResponse])
def read_latest_metrics_per_server(
    db: Session = Depends(get_db)
):
    return get_latest_metrics_per_server(db)
