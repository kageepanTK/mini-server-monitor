
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.alert import Alert
from app.models.metric import ServerMetric


THRESHOLDS = {
    "CPU": 90.0,
    "MEMORY": 90.0,
    "DISK": 85.0
}


def detect_alerts(db: Session, metric: ServerMetric):

    metric_values = {
        "CPU": metric.cpu_usage,
        "MEMORY": metric.memory_usage,
        "DISK": metric.disk_usage
    }

    detected_alerts = []

    for metric_type, value in metric_values.items():

        threshold = THRESHOLDS[metric_type]

        active_alert = (
            db.query(Alert)
            .filter(
                Alert.server_id == metric.server_id,
                Alert.metric_type == metric_type,
                Alert.status == "ACTIVE"
            )
            .order_by(Alert.id.desc())
            .first()
        )

        # Condition is above threshold.
        if value > threshold:

            if active_alert is None:

                alert = Alert(
                    server_id=metric.server_id,
                    metric_id=metric.id,
                    metric_type=metric_type,
                    value=value,
                    threshold=threshold,
                    severity="WARNING",
                    message=f"High {metric_type} usage detected",
                    status="ACTIVE"
                )

                db.add(alert)
                detected_alerts.append(alert)

        # Condition has returned to an acceptable level.
        elif active_alert is not None:

            active_alert.status = "RESOLVED"
            active_alert.resolved_at = datetime.now(timezone.utc)

            detected_alerts.append(active_alert)

    return detected_alerts
