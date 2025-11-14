"""Role profile repository."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ..models.db import RoleProfile as RoleProfileDB
from ..models.schemas import RoleProfile, RoleProfileCreate, RoleProfileUpdate
from .base import BaseRepository


class RoleProfileRepository(BaseRepository[RoleProfile, RoleProfileDB]):
    """Repository for RoleProfile entities."""

    def __init__(self, db: Session):
        """Initialize role profile repository."""
        super().__init__(db, RoleProfileDB, RoleProfile)

    def get_by_person_and_domain(self, person_id: UUID, domain: str) -> list[RoleProfile]:
        """Get role profiles for a person in a specific domain."""
        db_objs = (
            self.db.query(RoleProfileDB)
            .filter(RoleProfileDB.person_id == person_id, RoleProfileDB.domain == domain)
            .all()
        )
        return [RoleProfile.model_validate(obj) for obj in db_objs]

    def create_from_schema(self, obj_in: RoleProfileCreate) -> RoleProfile:
        """Create a new role profile from RoleProfileCreate schema."""
        db_obj = RoleProfileDB(**obj_in.model_dump())
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return RoleProfile.model_validate(db_obj)

    def update_from_schema(self, id: UUID, obj_in: RoleProfileUpdate) -> Optional[RoleProfile]:
        """Update a role profile from RoleProfileUpdate schema."""
        db_obj = self.db.query(RoleProfileDB).filter(RoleProfileDB.id == id).first()
        if db_obj is None:
            return None
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        self.db.commit()
        self.db.refresh(db_obj)
        return RoleProfile.model_validate(db_obj)

