
from sqlalchemy.orm import Session

from app.models.metric import ServerMetric
from app.schemas.metric import MetricCreate
from sqlalchemy import func
from sqlalchemy.orm import aliased
from app.core.logger import logger
from app.services.alert_service import detect_alerts


def create_metric(db, metrics):
    try:
        logger.info(
            "Receiving metrics for server_id=%s",
            metrics.server_id
        )

        new_metric = ServerMetric(
            server_id=metrics.server_id,
            hostname=metrics.hostname,
            cpu_usage=metrics.cpu_usage,
            memory_usage=metrics.memory_usage,
            disk_usage=metrics.disk_usage
        )

        db.add(new_metric)

        # Generate the metric ID without committing yet.
        db.flush()

        # Check thresholds and add alert records.
        alerts = detect_alerts(db, new_metric)

        # Save the metric and its alerts in one transaction.
        db.commit()
        db.refresh(new_metric)

        logger.info(
            "Metric saved successfully. ID=%s, server_id=%s",
            new_metric.id,
            new_metric.server_id
        )

        for alert in alerts:
            logger.warning(
                "Alert detected: %s | Server: %s | Value: %.2f | Threshold: %.2f",
                alert.metric_type,
                alert.server_id,
                alert.value,
                alert.threshold
            )

        return new_metric

    except Exception:
        db.rollback()

        logger.exception(
            "Failed to save metric and detect alerts for server_id=%s",
            metrics.server_id
        )

        raise


def get_metrics(
    db: Session,
    skip: int = 0,
    limit: int = 10,
    min_cpu: float | None = None,
    server_id: str | None = None
):
    query = db.query(ServerMetric)

    if server_id is not None:
        query = query.filter(
            ServerMetric.server_id == server_id
        )

    if min_cpu is not None:
        query = query.filter(
            ServerMetric.cpu_usage > min_cpu
        )

    total_records = query.count()

    metrics = (
        query
        .order_by(ServerMetric.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return total_records, metrics



def get_latest_metrics_per_server(db: Session):

    ranked_metrics = (
        db.query(
            ServerMetric,
            func.row_number().over(
                partition_by=ServerMetric.server_id,
                order_by=(
                    ServerMetric.created_at.desc(),
                    ServerMetric.id.desc()
                )
            ).label("row_num")
        )
        .filter(ServerMetric.server_id.isnot(None))
        .subquery()
    )

    latest_metric = aliased(ServerMetric, ranked_metrics)

    return (
        db.query(latest_metric)
        .filter(ranked_metrics.c.row_num == 1)
        .all()
    )

