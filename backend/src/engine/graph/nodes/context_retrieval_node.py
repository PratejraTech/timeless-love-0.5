"""Context retrieval node for graph execution."""

from typing import Any

from sqlalchemy.orm import Session

from ....engine.context import ContextService
from ..state import TranslationState


def create_load_relationship_context_node(db: Session) -> callable:
    """Create context retrieval node with dependencies.

    Args:
        db: Database session

    Returns:
        Context retrieval node function
    """

    def load_relationship_context(state: TranslationState) -> dict[str, Any]:
        """Node for retrieving context for translation.

        Args:
            state: Current graph state

        Returns:
            Updated state dictionary
        """
        if not state.message_original or not state.from_role or not state.to_role:
            return {
                "error": "Missing required state for context retrieval",
                "error_step": "load_relationship_context",
                "step_history": state.step_history + ["load_relationship_context"],
            }

        if not state.relationship_id:
            if state.interaction:
                state.relationship_id = state.interaction.relationship_id
            else:
                return {
                    "error": "Relationship ID not available",
                    "error_step": "load_relationship_context",
                    "step_history": state.step_history + ["load_relationship_context"],
                }

        context_service = ContextService(db)

        try:
            context = context_service.get_translation_context(
                message_original=state.message_original,
                from_role=state.from_role,
                to_role=state.to_role,
                relationship_id=state.relationship_id,
                interaction_id=state.interaction_id,
            )

            return {
                "context": context,
                "context_bundle": context,
                "step_history": state.step_history + ["load_relationship_context"],
            }
        except Exception as e:
            return {
                "error": str(e),
                "error_step": "load_relationship_context",
                "step_history": state.step_history + ["load_relationship_context"],
            }

    return load_relationship_context

