"""Replay past translations."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...repositories import MessageOriginalRepository, MessageTranslationRepository
from .trace_storage import TraceStorage


class ReplayService:
    """Service for replaying past translations."""

    def __init__(self, db: Session):
        """Initialize replay service.

        Args:
            db: Database session
        """
        self.db = db
        self.trace_storage = TraceStorage(db)
        self.message_repo = MessageOriginalRepository(db)
        self.translation_repo = MessageTranslationRepository(db)

    def replay_translation(
        self, execution_id: str
    ) -> Optional[dict]:
        """Replay a past translation execution.

        Args:
            execution_id: Execution ID to replay

        Returns:
            Replay result or None if trace not found
        """
        # Get trace
        trace = self.trace_storage.get_trace(execution_id)
        if not trace:
            return None

        # Reconstruct state from trace
        # In a full implementation, this would reconstruct the full execution
        result = {
            "execution_id": execution_id,
            "replayed": True,
            "trace": trace,
        }

        return result

    def get_replayable_translations(
        self, message_original_id: UUID, limit: int = 10
    ) -> list[dict]:
        """Get replayable translations for a message.

        Args:
            message_original_id: Message original ID
            limit: Maximum number of translations to return

        Returns:
            List of replayable translation metadata
        """
        # Get traces for message
        traces = self.trace_storage.get_traces_for_message(message_original_id, limit)

        return [
            {
                "execution_id": trace.get("execution_id"),
                "traced_at": trace.get("traced_at"),
                "replayable": True,
            }
            for trace in traces
        ]

