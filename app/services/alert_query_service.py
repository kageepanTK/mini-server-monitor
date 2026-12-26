from sqlalchemy.orm import Session

from app.models.alert import Alert


def get_alerts(
    db: Session,
    skip: int = 0,
    limit: int = 10,
    status: str | None = None,
    server_id: str | None = None
):
    query = db.query(Alert)

    if status is not None:
        query = query.filter(Alert.status == status.upper())

    if server_id is not None:
        query = query.filter(Alert.server_id == server_id)

    total_records = query.count()

    alerts = (
        query
        .order_by(Alert.created_at.desc(), Alert.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return total_records, alerts


def get_alert_by_id(db: Session, alert_id: int):
    return db.query(Alert).filter(Alert.id == alert_id).first()