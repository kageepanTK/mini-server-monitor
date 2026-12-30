
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class MetricCreate(BaseModel):

    server_id: str = Field(min_length=1, max_length=100)
    hostname: str = Field(min_length=1, max_length=255)

    cpu_usage: float = Field(ge=0, le=100)
    memory_usage: float = Field(ge=0, le=100)
    disk_usage: float = Field(ge=0, le=100)


class MetricResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    server_id: str | None
    hostname: str | None

    cpu_usage: float
    memory_usage: float
    disk_usage: float

    created_at: datetime

class ServerStatusResponse(MetricResponse):
    status: str
    last_seen_seconds: int