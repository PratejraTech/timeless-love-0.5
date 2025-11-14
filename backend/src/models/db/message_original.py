"""Message original database model - immutable canonical content."""

from sqlalchemy import Column, ForeignKey, Index, String, Text
from sqlalchemy.orm import relationship

from .base import BaseModel


class MessageOriginal(BaseModel):
    """Message original table - immutable canonical communication content."""

    __tablename__ = "messages_original"

    interaction_id = Column(
        String(36),
        ForeignKey("interactions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    content = Column(Text, nullable=False)
    content_type = Column(String(50), nullable=False, default="text", server_default="text")
    language_code = Column(String(10), nullable=True, index=True)
    extra_metadata = Column("metadata", Text, nullable=False, server_default="{}")

    # Relationships
    interaction = relationship("Interaction", back_populates="messages_original")
    translations = relationship("MessageTranslation", back_populates="message_original", cascade="all, delete-orphan")
    embedding_documents = relationship(
        "EmbeddingDocument",
        foreign_keys="EmbeddingDocument.source_id",
        primaryjoin="and_(EmbeddingDocument.source_type == 'message_original', EmbeddingDocument.source_id == MessageOriginal.id)",
        cascade="all, delete-orphan",
    )

    # Indexes
    __table_args__ = (
        Index("idx_message_original_interaction_created", "interaction_id", "created_at"),
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<MessageOriginal(id={self.id}, interaction_id={self.interaction_id})>"

