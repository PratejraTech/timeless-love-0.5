"""Embedding document database model."""

from sqlalchemy import Column, Index, String, Text

from .base import BaseModel


class EmbeddingDocument(BaseModel):
    """Embedding document table - semantic index entries for retrieval and analysis."""

    __tablename__ = "embedding_documents"

    source_type = Column(String(50), nullable=False, index=True)
    source_id = Column(String(36), nullable=False, index=True)
    content = Column(Text, nullable=False)
    embedding_model = Column(String(100), nullable=False, index=True)
    embedding_vector = Column(Text, nullable=False)
    extra_metadata = Column("metadata", Text, nullable=False, server_default="{}")

    # Indexes
    __table_args__ = (
        Index("idx_embedding_document_source", "source_type", "source_id"),
        Index("idx_embedding_document_model", "embedding_model", "created_at"),
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<EmbeddingDocument(id={self.id}, source_type={self.source_type}, source_id={self.source_id})>"

