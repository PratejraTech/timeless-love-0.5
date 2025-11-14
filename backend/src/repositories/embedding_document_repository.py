"""Embedding document repository."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ..models.db import EmbeddingDocument as EmbeddingDocumentDB
from ..models.schemas import EmbeddingDocument, EmbeddingDocumentCreate, EmbeddingDocumentUpdate
from .base import BaseRepository


class EmbeddingDocumentRepository(BaseRepository[EmbeddingDocument, EmbeddingDocumentDB]):
    """Repository for EmbeddingDocument entities."""

    def __init__(self, db: Session):
        """Initialize embedding document repository."""
        super().__init__(db, EmbeddingDocumentDB, EmbeddingDocument)

    def get_by_source(self, source_type: str, source_id: UUID) -> list[EmbeddingDocument]:
        """Get embedding documents by source type and ID."""
        db_objs = (
            self.db.query(EmbeddingDocumentDB)
            .filter(EmbeddingDocumentDB.source_type == source_type, EmbeddingDocumentDB.source_id == source_id)
            .all()
        )
        return [EmbeddingDocument.model_validate(obj) for obj in db_objs]

    def get_by_model(self, embedding_model: str, skip: int = 0, limit: int = 100) -> list[EmbeddingDocument]:
        """Get embedding documents by model."""
        db_objs = (
            self.db.query(EmbeddingDocumentDB)
            .filter(EmbeddingDocumentDB.embedding_model == embedding_model)
            .offset(skip)
            .limit(limit)
            .all()
        )
        return [EmbeddingDocument.model_validate(obj) for obj in db_objs]

    def create_from_schema(self, obj_in: EmbeddingDocumentCreate) -> EmbeddingDocument:
        """Create a new embedding document from EmbeddingDocumentCreate schema."""
        db_obj = EmbeddingDocumentDB(**obj_in.model_dump())
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return EmbeddingDocument.model_validate(db_obj)

    def update_from_schema(self, id: UUID, obj_in: EmbeddingDocumentUpdate) -> Optional[EmbeddingDocument]:
        """Update an embedding document from EmbeddingDocumentUpdate schema."""
        db_obj = self.db.query(EmbeddingDocumentDB).filter(EmbeddingDocumentDB.id == id).first()
        if db_obj is None:
            return None
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        self.db.commit()
        self.db.refresh(db_obj)
        return EmbeddingDocument.model_validate(db_obj)

