"""Message translation schema - generated role-appropriate representation."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field, field_validator


class MessageTranslationBase(BaseModel):
    """Base message translation schema with common fields."""

    message_original_id: UUID = Field(..., description="Reference to the original message")
    to_role_profile_id: UUID = Field(
        ..., description="Role profile for whom this translation is intended"
    )
    content: str = Field(..., min_length=1, description="The translated message content")
    content_type: str = Field(
        default="text",
        max_length=50,
        description="Content MIME type (e.g., text/plain, text/markdown)",
    )
    language_code: Optional[str] = Field(
        None, max_length=10, description="ISO 639-1 language code"
    )
    translation_metadata: Optional[dict] = Field(
        default_factory=dict,
        description="Translation-specific metadata (model, version, confidence, etc.)",
    )


class MessageTranslationCreate(MessageTranslationBase):
    """Schema for creating a new message translation."""

    @field_validator("content")
    @classmethod
    def validate_content_not_empty(cls, v: str) -> str:
        """Ensure content is not empty."""
        if not v or not v.strip():
            raise ValueError("Content cannot be empty")
        return v.strip()


class MessageTranslation(MessageTranslationBase):
    """Complete message translation schema with database fields."""

    id: UUID = Field(..., description="Unique identifier")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")

    class Config:
        """Pydantic configuration."""

        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174006",
                "message_original_id": "123e4567-e89b-12d3-a456-426614174005",
                "to_role_profile_id": "123e4567-e89b-12d3-a456-426614174004",
                "content": "Your words touch my heart deeply.",
                "content_type": "text/plain",
                "language_code": "en",
                "translation_metadata": {
                    "model": "gpt-4",
                    "version": "1.0",
                    "confidence": 0.95,
                },
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-01T00:00:00Z",
            }
        }

