
from sqlalchemy.orm import Session

from app.models.metric import ServerMetric
from app.schemas.metric import MetricCreate


def create_metric(
    db: Session,
    metrics: MetricCreate
):
    new_metric = ServerMetric(
        cpu_usage=metrics.cpu_usage,
        memory_usage=metrics.memory_usage,
        disk_usage=metrics.disk_usage
    )

    db.add(new_metric)
    db.commit()
    db.refresh(new_metric)

    return new_metric


def get_metrics(
    db: Session,
    skip: int = 0,
    limit: int = 10,
    min_cpu: float | None = None
):
    query = db.query(ServerMetric)

    if min_cpu is not None:
        query = query.filter(
            ServerMetric.cpu_usage > min_cpu
        )

    # Count all matching records before pagination
    total_records = query.count()

    # Retrieve only the requested page
    metrics = (
        query
        .order_by(ServerMetric.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return total_records, metrics
