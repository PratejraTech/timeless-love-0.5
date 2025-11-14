"""Role profile schema - person acting in a specific role within a domain."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field


class RoleProfileBase(BaseModel):
    """Base role profile schema with common fields."""

    person_id: UUID = Field(..., description="Reference to the person")
    domain: str = Field(..., min_length=1, max_length=100, description="Domain identifier")
    role_name: str = Field(..., min_length=1, max_length=100, description="Name of the role")
    role_metadata: Optional[dict] = Field(
        default_factory=dict, description="Role-specific metadata"
    )


class RoleProfileCreate(RoleProfileBase):
    """Schema for creating a new role profile."""

    pass


class RoleProfileUpdate(BaseModel):
    """Schema for updating an existing role profile."""

    role_name: Optional[str] = Field(None, min_length=1, max_length=100)
    role_metadata: Optional[dict] = None


class RoleProfile(RoleProfileBase):
    """Complete role profile schema with database fields."""

    id: UUID = Field(..., description="Unique identifier")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")

    class Config:
        """Pydantic configuration."""

        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174001",
                "person_id": "123e4567-e89b-12d3-a456-426614174000",
                "domain": "timeless_love",
                "role_name": "partner",
                "role_metadata": {"level": "primary"},
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-01T00:00:00Z",
            }
        }

