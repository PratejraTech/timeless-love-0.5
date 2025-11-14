"""Message original schema - immutable canonical communication content."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field, field_validator


class MessageOriginalBase(BaseModel):
    """Base message original schema with common fields."""

    interaction_id: UUID = Field(..., description="Reference to the interaction")
    content: str = Field(..., min_length=1, description="The original message content")
    content_type: str = Field(
        default="text",
        max_length=50,
        description="Content MIME type (e.g., text/plain, text/markdown)",
    )
    language_code: Optional[str] = Field(
        None, max_length=10, description="ISO 639-1 language code"
    )
    metadata: Optional[dict] = Field(
        default_factory=dict, description="Message-specific metadata"
    )


class MessageOriginalCreate(MessageOriginalBase):
    """Schema for creating a new original message."""

    @field_validator("content")
    @classmethod
    def validate_content_not_empty(cls, v: str) -> str:
        """Ensure content is not empty."""
        if not v or not v.strip():
            raise ValueError("Content cannot be empty")
        return v.strip()


class MessageOriginal(MessageOriginalBase):
    """Complete message original schema - immutable after creation."""

    id: UUID = Field(..., description="Unique identifier")
    created_at: datetime = Field(..., description="Creation timestamp (immutable)")

    class Config:
        """Pydantic configuration."""

        frozen = True  # Immutable - cannot be modified after creation
        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174005",
                "interaction_id": "123e4567-e89b-12d3-a456-426614174003",
                "content": "I love you more than words can express.",
                "content_type": "text/plain",
                "language_code": "en",
                "metadata": {"sentiment": "positive"},
                "created_at": "2024-01-01T00:00:00Z",
            }
        }

