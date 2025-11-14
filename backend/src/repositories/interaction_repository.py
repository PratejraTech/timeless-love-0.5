"""Interaction repository."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ..models.db import Interaction as InteractionDB
from ..models.schemas import Interaction, InteractionCreate, InteractionUpdate
from .base import BaseRepository


class InteractionRepository(BaseRepository[Interaction, InteractionDB]):
    """Repository for Interaction entities."""

    def __init__(self, db: Session):
        """Initialize interaction repository."""
        super().__init__(db, InteractionDB, Interaction)

    def get_by_relationship(self, relationship_id: UUID, skip: int = 0, limit: int = 100) -> list[Interaction]:
        """Get interactions by relationship ID."""
        db_objs = (
            self.db.query(InteractionDB)
            .filter(InteractionDB.relationship_id == relationship_id)
            .order_by(InteractionDB.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )
        return [Interaction.model_validate(obj) for obj in db_objs]

    def create_from_schema(self, obj_in: InteractionCreate) -> Interaction:
        """Create a new interaction from InteractionCreate schema."""
        db_obj = InteractionDB(**obj_in.model_dump())
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return Interaction.model_validate(db_obj)

    def update_from_schema(self, id: UUID, obj_in: InteractionUpdate) -> Optional[Interaction]:
        """Update an interaction from InteractionUpdate schema."""
        db_obj = self.db.query(InteractionDB).filter(InteractionDB.id == id).first()
        if db_obj is None:
            return None
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        self.db.commit()
        self.db.refresh(db_obj)
        return Interaction.model_validate(db_obj)

