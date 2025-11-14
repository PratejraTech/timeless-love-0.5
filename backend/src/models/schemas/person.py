"""Person schema - represents a human being, domain-free."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field, field_validator


class PersonBase(BaseModel):
    """Base person schema with common fields."""

    name: str = Field(..., min_length=1, max_length=255, description="Full name of the person")
    email: Optional[str] = Field(None, max_length=255, description="Email address")
    metadata: Optional[dict] = Field(
        default_factory=dict, description="Domain-free metadata dictionary"
    )


class PersonCreate(PersonBase):
    """Schema for creating a new person."""

    pass


class PersonUpdate(BaseModel):
    """Schema for updating an existing person."""

    name: Optional[str] = Field(None, min_length=1, max_length=255)
    email: Optional[str] = Field(None, max_length=255)
    metadata: Optional[dict] = None

    @field_validator("name")
    @classmethod
    def validate_name_not_empty(cls, v: Optional[str]) -> Optional[str]:
        """Ensure name is not empty if provided."""
        if v is not None and len(v.strip()) == 0:
            raise ValueError("Name cannot be empty")
        return v


class Person(PersonBase):
    """Complete person schema with database fields."""

    id: UUID = Field(..., description="Unique identifier")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")

    class Config:
        """Pydantic configuration."""

        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174000",
                "name": "Jane Doe",
                "email": "jane@example.com",
                "metadata": {},
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-01T00:00:00Z",
            }
        }

