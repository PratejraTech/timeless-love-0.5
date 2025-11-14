"""Relationship alert schema - structural anomaly or risk indicators."""

from datetime import datetime
from enum import Enum
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field


class AlertSeverity(str, Enum):
    """Alert severity levels."""

    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class AlertStatus(str, Enum):
    """Alert status."""

    OPEN = "open"
    ACKNOWLEDGED = "acknowledged"
    RESOLVED = "resolved"
    DISMISSED = "dismissed"


class RelationshipAlertBase(BaseModel):
    """Base relationship alert schema with common fields."""

    relationship_id: UUID = Field(..., description="Reference to the relationship")
    alert_type: str = Field(
        ..., max_length=50, description="Type of alert (e.g., communication_gap, sentiment_drop)"
    )
    severity: AlertSeverity = Field(..., description="Severity level")
    status: AlertStatus = Field(default=AlertStatus.OPEN, description="Current status")
    title: str = Field(..., min_length=1, max_length=255, description="Alert title")
    description: Optional[str] = Field(None, description="Detailed alert description")
    detected_at: datetime = Field(..., description="When the alert was detected")
    metadata: Optional[dict] = Field(
        default_factory=dict, description="Alert-specific metadata"
    )


class RelationshipAlertCreate(RelationshipAlertBase):
    """Schema for creating a new relationship alert."""

    pass


class RelationshipAlertUpdate(BaseModel):
    """Schema for updating an existing relationship alert."""

    status: Optional[AlertStatus] = None
    description: Optional[str] = None
    metadata: Optional[dict] = None


class RelationshipAlert(RelationshipAlertBase):
    """Complete relationship alert schema with database fields."""

    id: UUID = Field(..., description="Unique identifier")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")

    class Config:
        """Pydantic configuration."""

        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174010",
                "relationship_id": "123e4567-e89b-12d3-a456-426614174002",
                "alert_type": "communication_gap",
                "severity": AlertSeverity.MEDIUM,
                "status": AlertStatus.OPEN,
                "title": "Unusual communication gap detected",
                "description": "No communication for 7 days, exceeding normal pattern",
                "detected_at": "2024-01-08T00:00:00Z",
                "metadata": {"gap_days": 7, "normal_average": 2.5},
                "created_at": "2024-01-08T00:00:00Z",
                "updated_at": "2024-01-08T00:00:00Z",
            }
        }

