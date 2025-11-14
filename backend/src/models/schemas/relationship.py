"""Relationship schema - multi-member, multi-role container."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field, field_validator


class RelationshipBase(BaseModel):
    """Base relationship schema with common fields."""

    domain: str = Field(..., min_length=1, max_length=100, description="Domain identifier")
    name: Optional[str] = Field(None, max_length=255, description="Optional relationship name")
    relationship_metadata: Optional[dict] = Field(
        default_factory=dict, description="Relationship-specific metadata"
    )


class RelationshipCreate(RelationshipBase):
    """Schema for creating a new relationship."""

    pass


class RelationshipUpdate(BaseModel):
    """Schema for updating an existing relationship."""

    name: Optional[str] = Field(None, max_length=255)
    relationship_metadata: Optional[dict] = None


class Relationship(RelationshipBase):
    """Complete relationship schema with database fields."""

    id: UUID = Field(..., description="Unique identifier")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")

    class Config:
        """Pydantic configuration."""

        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174002",
                "domain": "timeless_love",
                "name": "Primary Partnership",
                "relationship_metadata": {"type": "romantic"},
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-01T00:00:00Z",
            }
        }

