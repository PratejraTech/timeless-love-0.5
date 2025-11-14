"""Relationship alert repository."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ..models.db import RelationshipAlert as RelationshipAlertDB
from ..models.schemas import RelationshipAlert, RelationshipAlertCreate, RelationshipAlertUpdate
from .base import BaseRepository


class RelationshipAlertRepository(BaseRepository[RelationshipAlert, RelationshipAlertDB]):
    """Repository for RelationshipAlert entities."""

    def __init__(self, db: Session):
        """Initialize relationship alert repository."""
        super().__init__(db, RelationshipAlertDB, RelationshipAlert)

    def get_by_relationship(self, relationship_id: UUID, skip: int = 0, limit: int = 100) -> list[RelationshipAlert]:
        """Get alerts by relationship ID."""
        db_objs = (
            self.db.query(RelationshipAlertDB)
            .filter(RelationshipAlertDB.relationship_id == relationship_id)
            .order_by(RelationshipAlertDB.detected_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )
        return [RelationshipAlert.model_validate(obj) for obj in db_objs]

    def get_by_status(self, relationship_id: UUID, status: str, skip: int = 0, limit: int = 100) -> list[RelationshipAlert]:
        """Get alerts by relationship ID and status."""
        db_objs = (
            self.db.query(RelationshipAlertDB)
            .filter(RelationshipAlertDB.relationship_id == relationship_id, RelationshipAlertDB.status == status)
            .order_by(RelationshipAlertDB.detected_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )
        return [RelationshipAlert.model_validate(obj) for obj in db_objs]

    def create_from_schema(self, obj_in: RelationshipAlertCreate) -> RelationshipAlert:
        """Create a new alert from RelationshipAlertCreate schema."""
        db_obj = RelationshipAlertDB(**obj_in.model_dump())
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return RelationshipAlert.model_validate(db_obj)

    def update_from_schema(self, id: UUID, obj_in: RelationshipAlertUpdate) -> Optional[RelationshipAlert]:
        """Update an alert from RelationshipAlertUpdate schema."""
        db_obj = self.db.query(RelationshipAlertDB).filter(RelationshipAlertDB.id == id).first()
        if db_obj is None:
            return None
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        self.db.commit()
        self.db.refresh(db_obj)
        return RelationshipAlert.model_validate(db_obj)

