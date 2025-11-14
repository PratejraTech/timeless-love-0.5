"""Embedding document schema - semantic index entries for retrieval and analysis."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field, field_validator


class EmbeddingDocumentBase(BaseModel):
    """Base embedding document schema with common fields."""

    source_type: str = Field(
        ..., max_length=50, description="Source type (message_original, message_translation, etc.)"
    )
    source_id: UUID = Field(..., description="ID of the source entity")
    content: str = Field(..., min_length=1, description="Text content to be embedded")
    embedding_model: str = Field(
        ..., max_length=100, description="Model used for embedding (e.g., text-embedding-3-small)"
    )
    embedding_vector: list[float] = Field(..., description="The embedding vector")
    metadata: Optional[dict] = Field(
        default_factory=dict, description="Document-specific metadata"
    )


class EmbeddingDocumentCreate(EmbeddingDocumentBase):
    """Schema for creating a new embedding document."""

    @field_validator("embedding_vector")
    @classmethod
    def validate_embedding_not_empty(cls, v: list[float]) -> list[float]:
        """Ensure embedding vector is not empty."""
        if not v or len(v) == 0:
            raise ValueError("Embedding vector cannot be empty")
        return v


class EmbeddingDocumentUpdate(BaseModel):
    """Schema for updating an existing embedding document."""

    content: Optional[str] = Field(None, min_length=1)
    embedding_vector: Optional[list[float]] = None
    metadata: Optional[dict] = None


class EmbeddingDocument(EmbeddingDocumentBase):
    """Complete embedding document schema with database fields."""

    id: UUID = Field(..., description="Unique identifier")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")

    class Config:
        """Pydantic configuration."""

        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174008",
                "source_type": "message_original",
                "source_id": "123e4567-e89b-12d3-a456-426614174005",
                "content": "I love you more than words can express.",
                "embedding_model": "text-embedding-3-small",
                "embedding_vector": [0.1, 0.2, 0.3, ...],
                "metadata": {"dimension": 1536},
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-01T00:00:00Z",
            }
        }

