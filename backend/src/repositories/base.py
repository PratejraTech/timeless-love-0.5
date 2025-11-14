"""Base repository with common CRUD operations."""

from typing import Generic, Optional, TypeVar
from uuid import UUID

from sqlalchemy.orm import Session

from pydantic import BaseModel as PydanticBase

# Type variables
T = TypeVar("T", bound=PydanticBase)
DBModel = TypeVar("DBModel")


class BaseRepository(Generic[T, DBModel]):
    """Abstract base repository with common CRUD operations."""

    def __init__(self, db: Session, db_model: type[DBModel], schema: type[T]):
        """Initialize repository with database session and model types."""
        self.db = db
        self.db_model = db_model
        self.schema = schema

    def get(self, id: UUID) -> Optional[T]:
        """Get entity by ID."""
        db_obj = self.db.query(self.db_model).filter(self.db_model.id == id).first()
        if db_obj is None:
            return None
        return self.schema.model_validate(db_obj)

    def get_all(self, skip: int = 0, limit: int = 100) -> list[T]:
        """Get all entities with pagination."""
        db_objs = self.db.query(self.db_model).offset(skip).limit(limit).all()
        return [self.schema.model_validate(obj) for obj in db_objs]

    def create(self, obj_in: T) -> T:
        """Create a new entity."""
        db_obj = self.db_model(**obj_in.model_dump(exclude={"id", "created_at", "updated_at"}))
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return self.schema.model_validate(db_obj)

    def update(self, id: UUID, obj_in: T) -> Optional[T]:
        """Update an existing entity."""
        db_obj = self.db.query(self.db_model).filter(self.db_model.id == id).first()
        if db_obj is None:
            return None
        update_data = obj_in.model_dump(exclude={"id", "created_at", "updated_at"}, exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        self.db.commit()
        self.db.refresh(db_obj)
        return self.schema.model_validate(db_obj)

    def delete(self, id: UUID) -> bool:
        """Delete an entity by ID."""
        db_obj = self.db.query(self.db_model).filter(self.db_model.id == id).first()
        if db_obj is None:
            return False
        self.db.delete(db_obj)
        self.db.commit()
        return True

