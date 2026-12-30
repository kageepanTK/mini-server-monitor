
from sqlalchemy.orm import Session

from app.models.metric import ServerMetric
from app.schemas.metric import MetricCreate
from sqlalchemy import func
from sqlalchemy.orm import aliased
from app.core.logger import logger
from app.services.alert_service import detect_alerts
from datetime import datetime, timedelta, timezone
from sqlalchemy import text
from datetime import datetime, timedelta, timezone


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
    server_id: str | None = None,
    hours: int | None = None
):
    query = db.query(ServerMetric)

    # Filter by server
    if server_id is not None:
        query = query.filter(
            ServerMetric.server_id == server_id
        )

    # Filter by minimum CPU usage
    if min_cpu is not None:
        query = query.filter(
            ServerMetric.cpu_usage > min_cpu
        )

    # Filter by historical time range
    if hours is not None:
        cutoff_time = (
            datetime.now(timezone.utc) - timedelta(hours=hours)
        ).replace(tzinfo=None)

        query = query.filter(
            ServerMetric.created_at >= cutoff_time
        )

    # Count after applying all filters
    total_records = query.count()

    # Retrieve newest records first
    metrics = (
        query
        .order_by(
            ServerMetric.created_at.desc(),
            ServerMetric.id.desc()
        )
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


def get_aggregated_metric_history(
    db: Session,
    hours: int,
    server_id: str | None = None
):
    bucket_intervals = {
        1: "1 minute",
        6: "5 minutes",
        24: "15 minutes",
        168: "1 hour",
        720: "6 hours",
    }

    if hours not in bucket_intervals:
        raise ValueError("Unsupported historical time range")

    bucket = bucket_intervals[hours]

    cutoff_time = (
        datetime.now(timezone.utc) - timedelta(hours=hours)
    ).replace(tzinfo=None)

    query = text("""
        
        SELECT
            date_bin(
                CAST(:bucket AS interval),
                created_at,
                TIMESTAMP '2000-01-01 00:00:00'
            ) AS timestamp,

            AVG(cpu_usage) AS cpu,
            AVG(memory_usage) AS memory,
            AVG(disk_usage) AS disk,

            COUNT(*) AS sample_count

        FROM server_metrics

        WHERE created_at >= :cutoff_time

        AND (
            CAST(:server_id AS VARCHAR) IS NULL
            OR server_id = CAST(:server_id AS VARCHAR)
        )

        GROUP BY timestamp

        ORDER BY timestamp ASC

    """)

    result = db.execute(
        query,
        {
            "bucket": bucket,
            "cutoff_time": cutoff_time,
            "server_id": server_id,
        }
    ).mappings().all()

    return [
        {
            "timestamp": row["timestamp"],
            "cpu": round(float(row["cpu"]), 2),
            "memory": round(float(row["memory"]), 2),
            "disk": round(float(row["disk"]), 2),
            "sample_count": row["sample_count"],
        }
        for row in result
    ]

