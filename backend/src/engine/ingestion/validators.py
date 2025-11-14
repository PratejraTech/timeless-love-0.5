"""Input validation before storage."""

from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field, field_validator


class RawTextInput(BaseModel):
    """Raw text input schema."""

    content: str = Field(..., min_length=1, description="Text content")
    content_type: str = Field(default="text/plain", max_length=50, description="Content MIME type")
    language_code: Optional[str] = Field(None, max_length=10, description="ISO 639-1 language code")
    metadata: Optional[dict] = Field(default_factory=dict, description="Additional metadata")

    @field_validator("content")
    @classmethod
    def validate_content_not_empty(cls, v: str) -> str:
        """Ensure content is not empty."""
        if not v or not v.strip():
            raise ValueError("Content cannot be empty")
        return v.strip()


class MediaInput(BaseModel):
    """Media input schema."""

    file_data: bytes = Field(..., description="File data")
    filename: str = Field(..., min_length=1, description="Original filename")
    mime_type: str = Field(..., description="MIME type")
    metadata: Optional[dict] = Field(default_factory=dict, description="Additional metadata")

    @field_validator("file_data")
    @classmethod
    def validate_file_not_empty(cls, v: bytes) -> bytes:
        """Ensure file data is not empty."""
        if not v or len(v) == 0:
            raise ValueError("File data cannot be empty")
        return v


class IngestionInput(BaseModel):
    """Complete ingestion input schema."""

    interaction_id: UUID = Field(..., description="Interaction ID this content belongs to")
    text_input: Optional[RawTextInput] = Field(None, description="Text input")
    media_inputs: list[MediaInput] = Field(default_factory=list, description="Media inputs")
    metadata: Optional[dict] = Field(default_factory=dict, description="Additional metadata")

    @field_validator("text_input", "media_inputs")
    @classmethod
    def validate_at_least_one_input(cls, v, info):
        """Ensure at least one input type is provided."""
        if info.data.get("text_input") is None and not info.data.get("media_inputs"):
            raise ValueError("At least one of text_input or media_inputs must be provided")
        return v


class InputValidator:
    """Validates input before ingestion."""

    @staticmethod
    def validate_text_input(text_input: RawTextInput) -> RawTextInput:
        """Validate text input."""
        return text_input

    @staticmethod
    def validate_media_input(media_input: MediaInput) -> MediaInput:
        """Validate media input."""
        # Validate file size (max 100MB)
        max_size = 100 * 1024 * 1024  # 100MB
        if len(media_input.file_data) > max_size:
            raise ValueError(f"File size exceeds maximum of {max_size} bytes")

        # Validate MIME type
        allowed_mime_types = [
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
            "video/mp4",
            "video/webm",
            "audio/mpeg",
            "audio/wav",
            "audio/ogg",
            "application/pdf",
            "text/plain",
        ]
        if media_input.mime_type not in allowed_mime_types:
            raise ValueError(f"MIME type {media_input.mime_type} is not allowed")

        return media_input

    @staticmethod
    def validate_ingestion_input(ingestion_input: IngestionInput) -> IngestionInput:
        """Validate complete ingestion input."""
        if ingestion_input.text_input:
            InputValidator.validate_text_input(ingestion_input.text_input)

        for media_input in ingestion_input.media_inputs:
            InputValidator.validate_media_input(media_input)

        return ingestion_input

