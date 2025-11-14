"""Person repository."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ..models.db import Person as PersonDB
from ..models.schemas import Person, PersonCreate, PersonUpdate
from .base import BaseRepository


class PersonRepository(BaseRepository[Person, PersonDB]):
    """Repository for Person entities."""

    def __init__(self, db: Session):
        """Initialize person repository."""
        super().__init__(db, PersonDB, Person)

    def get_by_email(self, email: str) -> Optional[Person]:
        """Get person by email address."""
        db_obj = self.db.query(PersonDB).filter(PersonDB.email == email).first()
        if db_obj is None:
            return None
        return Person.model_validate(db_obj)

    def create_from_schema(self, obj_in: PersonCreate) -> Person:
        """Create a new person from PersonCreate schema."""
        db_obj = PersonDB(**obj_in.model_dump())
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return Person.model_validate(db_obj)

    def update_from_schema(self, id: UUID, obj_in: PersonUpdate) -> Optional[Person]:
        """Update a person from PersonUpdate schema."""
        db_obj = self.db.query(PersonDB).filter(PersonDB.id == id).first()
        if db_obj is None:
            return None
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        self.db.commit()
        self.db.refresh(db_obj)
        return Person.model_validate(db_obj)

