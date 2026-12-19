
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class MetricCreate(BaseModel):
    cpu_usage: float = Field(ge=0, le=100)
    memory_usage: float = Field(ge=0, le=100)
    disk_usage: float = Field(ge=0, le=100)


class MetricResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    cpu_usage: float
    memory_usage: float
    disk_usage: float
    created_at: datetime
