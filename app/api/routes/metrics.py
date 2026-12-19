
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.dependencies import get_db
from app.models.metric import ServerMetric
from app.schemas.metric import MetricCreate, MetricResponse
from app.services.metric_service import create_metric, get_metrics

router = APIRouter(
    prefix="/api/v1/metrics",
    tags=["Metrics"]
)


@router.post("", response_model=MetricResponse)
def create_metrics(
    metrics: MetricCreate,
    db: Session = Depends(get_db)
):
    return create_metric(db, metrics)



@router.get("")
def read_metrics(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    min_cpu: float | None = Query(default=None, ge=0, le=100),
    db: Session = Depends(get_db)
):
    total_records, metrics = get_metrics(
        db, skip, limit, min_cpu
    )

    return {
        "skip": skip,
        "limit": limit,
        "min_cpu": min_cpu,
        "total_records": total_records,
        "data": metrics
    }
