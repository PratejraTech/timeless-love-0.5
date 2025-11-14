"""Relationship repository."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ..models.db import Relationship as RelationshipDB
from ..models.schemas import Relationship as RelationshipSchema, RelationshipCreate, RelationshipUpdate
from .base import BaseRepository


class RelationshipRepository(BaseRepository[RelationshipSchema, RelationshipDB]):
    """Repository for Relationship entities."""

    def __init__(self, db: Session):
        """Initialize relationship repository."""
        super().__init__(db, RelationshipDB, RelationshipSchema)

    def get_by_domain(self, domain: str, skip: int = 0, limit: int = 100) -> list[RelationshipSchema]:
        """Get relationships by domain."""
        db_objs = (
            self.db.query(RelationshipDB)
            .filter(RelationshipDB.domain == domain)
            .offset(skip)
            .limit(limit)
            .all()
        )
        return [RelationshipSchema.model_validate(obj) for obj in db_objs]

    def create_from_schema(self, obj_in: RelationshipCreate) -> RelationshipSchema:
        """Create a new relationship from RelationshipCreate schema."""
        db_obj = RelationshipDB(**obj_in.model_dump())
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return RelationshipSchema.model_validate(db_obj)

    def update_from_schema(self, id: UUID, obj_in: RelationshipUpdate) -> Optional[RelationshipSchema]:
        """Update a relationship from RelationshipUpdate schema."""
        db_obj = self.db.query(RelationshipDB).filter(RelationshipDB.id == id).first()
        if db_obj is None:
            return None
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        self.db.commit()
        self.db.refresh(db_obj)
        return RelationshipSchema.model_validate(db_obj)

