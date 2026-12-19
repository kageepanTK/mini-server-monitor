
from datetime import datetime

from sqlalchemy import Integer, Float, DateTime
from sqlalchemy.orm import Mapped, mapped_column

from app.database.connection import Base


class ServerMetric(Base):
    __tablename__ = "server_metrics"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    cpu_usage: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    memory_usage: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    disk_usage: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )
