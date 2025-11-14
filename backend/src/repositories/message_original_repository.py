"""Message original repository - immutable messages."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ..models.db import MessageOriginal as MessageOriginalDB
from ..models.schemas import MessageOriginal, MessageOriginalCreate
from .base import BaseRepository


class MessageOriginalRepository(BaseRepository[MessageOriginal, MessageOriginalDB]):
    """Repository for MessageOriginal entities - immutable after creation."""

    def __init__(self, db: Session):
        """Initialize message original repository."""
        super().__init__(db, MessageOriginalDB, MessageOriginal)

    def get_by_interaction(self, interaction_id: UUID) -> list[MessageOriginal]:
        """Get original messages by interaction ID."""
        db_objs = (
            self.db.query(MessageOriginalDB)
            .filter(MessageOriginalDB.interaction_id == interaction_id)
            .order_by(MessageOriginalDB.created_at.asc())
            .all()
        )
        return [MessageOriginal.model_validate(obj) for obj in db_objs]

    def create_from_schema(self, obj_in: MessageOriginalCreate) -> MessageOriginal:
        """Create a new original message from MessageOriginalCreate schema."""
        db_obj = MessageOriginalDB(**obj_in.model_dump())
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return MessageOriginal.model_validate(db_obj)

    def update(self, id: UUID, obj_in: MessageOriginal) -> Optional[MessageOriginal]:
        """Update is not allowed for immutable messages."""
        raise ValueError("MessageOriginal is immutable and cannot be updated")

