"""Message translation repository."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ..models.db import MessageTranslation as MessageTranslationDB
from ..models.schemas import MessageTranslation, MessageTranslationCreate
from .base import BaseRepository


class MessageTranslationRepository(BaseRepository[MessageTranslation, MessageTranslationDB]):
    """Repository for MessageTranslation entities."""

    def __init__(self, db: Session):
        """Initialize message translation repository."""
        super().__init__(db, MessageTranslationDB, MessageTranslation)

    def get_by_original_message(self, message_original_id: UUID) -> list[MessageTranslation]:
        """Get translations for an original message."""
        db_objs = (
            self.db.query(MessageTranslationDB)
            .filter(MessageTranslationDB.message_original_id == message_original_id)
            .order_by(MessageTranslationDB.created_at.asc())
            .all()
        )
        return [MessageTranslation.model_validate(obj) for obj in db_objs]

    def get_by_role_profile(self, to_role_profile_id: UUID, skip: int = 0, limit: int = 100) -> list[MessageTranslation]:
        """Get translations for a specific role profile."""
        db_objs = (
            self.db.query(MessageTranslationDB)
            .filter(MessageTranslationDB.to_role_profile_id == to_role_profile_id)
            .order_by(MessageTranslationDB.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )
        return [MessageTranslation.model_validate(obj) for obj in db_objs]

    def create_from_schema(self, obj_in: MessageTranslationCreate) -> MessageTranslation:
        """Create a new translation from MessageTranslationCreate schema."""
        db_obj = MessageTranslationDB(**obj_in.model_dump())
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return MessageTranslation.model_validate(db_obj)

