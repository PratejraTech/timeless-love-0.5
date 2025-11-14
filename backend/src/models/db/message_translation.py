"""Message translation database model."""

from sqlalchemy import Column, ForeignKey, Index, String, Text
from sqlalchemy.orm import relationship

from .base import BaseModel


class MessageTranslation(BaseModel):
    """Message translation table - generated role-appropriate representation."""

    __tablename__ = "messages_translation"

    message_original_id = Column(
        String(36),
        ForeignKey("messages_original.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    to_role_profile_id = Column(
        String(36),
        ForeignKey("role_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    content = Column(Text, nullable=False)
    content_type = Column(String(50), nullable=False, default="text", server_default="text")
    language_code = Column(String(10), nullable=True, index=True)
    translation_metadata = Column(Text, nullable=False, server_default="{}")

    # Relationships
    message_original = relationship("MessageOriginal", back_populates="translations")
    to_role_profile = relationship("RoleProfile")
    embedding_documents = relationship(
        "EmbeddingDocument",
        foreign_keys="EmbeddingDocument.source_id",
        primaryjoin="and_(EmbeddingDocument.source_type == 'message_translation', EmbeddingDocument.source_id == MessageTranslation.id)",
        cascade="all, delete-orphan",
    )

    # Indexes
    __table_args__ = (
        Index("idx_message_translation_original_role", "message_original_id", "to_role_profile_id"),
        Index("idx_message_translation_role_created", "to_role_profile_id", "created_at"),
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<MessageTranslation(id={self.id}, message_original_id={self.message_original_id}, to_role_profile_id={self.to_role_profile_id})>"

