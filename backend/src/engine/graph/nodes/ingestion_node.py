"""Ingestion node for graph execution."""

from typing import Any, Optional

from sqlalchemy.orm import Session

from ...ingestion import IngestionService
from ..state import TranslationState


def create_ingest_event_node(db: Session) -> callable:
    """Create ingestion node with dependencies.

    Args:
        db: Database session

    Returns:
        Ingestion node function
    """

    def ingest_event(state: TranslationState) -> dict[str, Any]:
        """Node for ingesting raw input and storing as MessageOriginal.

        Args:
            state: Current graph state

        Returns:
            Updated state dictionary
        """
        # If message_original_id is already provided, skip ingestion
        if state.message_original_id:
            from ....repositories import MessageOriginalRepository

            message_repo = MessageOriginalRepository(db)
            message_original = message_repo.get(state.message_original_id)
            if message_original:
                return {
                    "message_original": message_original,
                    "step_history": state.step_history + ["ingest_event"],
                }

        # If message_original is already set, skip ingestion
        if state.message_original:
            return {
                "step_history": state.step_history + ["ingest_event"],
            }

        # If no interaction_id, we cannot ingest
        if not state.interaction_id:
            return {
                "error": "Interaction ID required for ingestion",
                "error_step": "ingest_event",
                "step_history": state.step_history + ["ingest_event"],
            }

        # For now, if no raw input provided in state, skip ingestion
        # In a full implementation, state would have raw_input field with text/media
        # This node is a placeholder for actual ingestion logic
        # When raw input is provided, it would use IngestionService to process and store

        ingestion_service = IngestionService(db)

        # Placeholder: In a full implementation, we would:
        # 1. Get raw_input from state (text, media, etc.)
        # 2. Call ingestion_service.ingest(IngestionInput(...))
        # 3. Store result in state.message_original and state.media_assets

        return {
            "step_history": state.step_history + ["ingest_event"],
        }

    return ingest_event

