"""Media asset schema - images/audio/video associated with interactions."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field


class MediaAssetBase(BaseModel):
    """Base media asset schema with common fields."""

    interaction_id: UUID = Field(..., description="Reference to the interaction")
    storage_key: str = Field(..., min_length=1, description="S3 storage key/path")
    storage_bucket: str = Field(..., min_length=1, description="S3 bucket name")
    media_type: str = Field(
        ..., max_length=50, description="Media type (image, audio, video, document)"
    )
    mime_type: str = Field(..., max_length=100, description="MIME type (e.g., image/jpeg)")
    file_size_bytes: Optional[int] = Field(None, ge=0, description="File size in bytes")
    width: Optional[int] = Field(None, ge=0, description="Width in pixels (for images/video)")
    height: Optional[int] = Field(None, ge=0, description="Height in pixels (for images/video)")
    duration_seconds: Optional[float] = Field(None, ge=0, description="Duration in seconds (for audio/video)")
    metadata: Optional[dict] = Field(
        default_factory=dict, description="Media-specific metadata"
    )


class MediaAssetCreate(MediaAssetBase):
    """Schema for creating a new media asset."""

    pass


class MediaAssetUpdate(BaseModel):
    """Schema for updating an existing media asset."""

    metadata: Optional[dict] = None


class MediaAsset(MediaAssetBase):
    """Complete media asset schema with database fields."""

    id: UUID = Field(..., description="Unique identifier")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")

    class Config:
        """Pydantic configuration."""

        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174007",
                "interaction_id": "123e4567-e89b-12d3-a456-426614174003",
                "storage_key": "interactions/123e4567/image.jpg",
                "storage_bucket": "relationshipos-media",
                "media_type": "image",
                "mime_type": "image/jpeg",
                "file_size_bytes": 102400,
                "width": 1920,
                "height": 1080,
                "duration_seconds": None,
                "metadata": {"camera": "iPhone 13"},
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-01T00:00:00Z",
            }
        }

