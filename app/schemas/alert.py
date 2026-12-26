from datetime import datetime
from pydantic import BaseModel, ConfigDict


class AlertResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    server_id: str
    metric_id: int
    metric_type: str
    value: float
    threshold: float
    severity: str
    message: str
    status: str
    created_at: datetime
    resolved_at: datetime | None


class AlertListResponse(BaseModel):
    skip: int
    limit: int
    total_records: int
    data: list[AlertResponse]