"""Media asset database model."""

from sqlalchemy import Column, Float, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import relationship

from .base import BaseModel


class MediaAsset(BaseModel):
    """Media asset table - images/audio/video associated with interactions."""

    __tablename__ = "media_assets"

    interaction_id = Column(
        String(36),
        ForeignKey("interactions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    storage_key = Column(String(512), nullable=False)
    storage_bucket = Column(String(255), nullable=False)
    media_type = Column(String(50), nullable=False, index=True)
    mime_type = Column(String(100), nullable=False)
    file_size_bytes = Column(Integer, nullable=True)
    width = Column(Integer, nullable=True)
    height = Column(Integer, nullable=True)
    duration_seconds = Column(Float, nullable=True)
    extra_metadata = Column("metadata", Text, nullable=False, server_default="{}")

    # Relationships
    interaction = relationship("Interaction", back_populates="media_assets")

    # Indexes
    __table_args__ = (
        Index("idx_media_asset_storage", "storage_bucket", "storage_key"),
        Index("idx_media_asset_interaction_created", "interaction_id", "created_at"),
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<MediaAsset(id={self.id}, interaction_id={self.interaction_id}, media_type={self.media_type})>"

