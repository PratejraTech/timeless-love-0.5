"""Relationship metrics schema - aggregation layer for relationship health and patterns."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field


class RelationshipMetricsBase(BaseModel):
    """Base relationship metrics schema with common fields."""

    relationship_id: UUID = Field(..., description="Reference to the relationship")
    metric_type: str = Field(
        ..., max_length=50, description="Type of metric (e.g., communication_frequency, sentiment_score)"
    )
    metric_value: float = Field(..., description="Numeric value of the metric")
    metric_unit: Optional[str] = Field(None, max_length=20, description="Unit of measurement")
    period_start: datetime = Field(..., description="Start of the measurement period")
    period_end: datetime = Field(..., description="End of the measurement period")
    metadata: Optional[dict] = Field(
        default_factory=dict, description="Metric-specific metadata"
    )


class RelationshipMetricsCreate(RelationshipMetricsBase):
    """Schema for creating new relationship metrics."""

    pass


class RelationshipMetricsUpdate(BaseModel):
    """Schema for updating existing relationship metrics."""

    metric_value: Optional[float] = None
    metadata: Optional[dict] = None


class RelationshipMetrics(RelationshipMetricsBase):
    """Complete relationship metrics schema with database fields."""

    id: UUID = Field(..., description="Unique identifier")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")

    class Config:
        """Pydantic configuration."""

        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174009",
                "relationship_id": "123e4567-e89b-12d3-a456-426614174002",
                "metric_type": "communication_frequency",
                "metric_value": 12.5,
                "metric_unit": "messages_per_day",
                "period_start": "2024-01-01T00:00:00Z",
                "period_end": "2024-01-31T23:59:59Z",
                "metadata": {"method": "rolling_average"},
                "created_at": "2024-01-31T23:59:59Z",
                "updated_at": "2024-01-31T23:59:59Z",
            }
        }

