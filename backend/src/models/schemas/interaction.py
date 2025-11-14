"""Interaction schema - single communication event between roles."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field


class InteractionBase(BaseModel):
    """Base interaction schema with common fields."""

    relationship_id: UUID = Field(..., description="Reference to the relationship")
    from_role_profile_id: UUID = Field(..., description="Role profile that initiated the interaction")
    to_role_profile_id: UUID = Field(..., description="Role profile that receives the interaction")
    interaction_type: str = Field(
        ..., min_length=1, max_length=50, description="Type of interaction (e.g., message, call)"
    )
    interaction_metadata: Optional[dict] = Field(
        default_factory=dict, description="Interaction-specific metadata"
    )


class InteractionCreate(InteractionBase):
    """Schema for creating a new interaction."""

    pass


class InteractionUpdate(BaseModel):
    """Schema for updating an existing interaction."""

    interaction_type: Optional[str] = Field(None, min_length=1, max_length=50)
    interaction_metadata: Optional[dict] = None


class Interaction(InteractionBase):
    """Complete interaction schema with database fields."""

    id: UUID = Field(..., description="Unique identifier")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")

    class Config:
        """Pydantic configuration."""

        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174003",
                "relationship_id": "123e4567-e89b-12d3-a456-426614174002",
                "from_role_profile_id": "123e4567-e89b-12d3-a456-426614174001",
                "to_role_profile_id": "123e4567-e89b-12d3-a456-426614174004",
                "interaction_type": "message",
                "interaction_metadata": {"channel": "text"},
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-01T00:00:00Z",
            }
        }

