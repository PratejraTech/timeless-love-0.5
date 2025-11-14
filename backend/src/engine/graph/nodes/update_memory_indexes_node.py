"""Update memory indexes node for graph execution."""

from typing import Any

from sqlalchemy.orm import Session

from ....engine.memory import MemoryOrchestrator
from ..state import TranslationState


def create_update_memory_indexes_node(db: Session) -> callable:
    """Create update memory indexes node with dependencies.

    Args:
        db: Database session

    Returns:
        Update memory indexes node function
    """

    def update_memory_indexes(state: TranslationState) -> dict[str, Any]:
        """Node for updating memory indexes with embeddings.

        Args:
            state: Current graph state

        Returns:
            Updated state dictionary
        """
        # This node is non-blocking - errors don't stop execution
        if not state.message_original:
            return {
                "step_history": state.step_history + ["update_memory_indexes"],
            }

        if not state.relationship_id:
            return {
                "step_history": state.step_history + ["update_memory_indexes"],
            }

        try:
            memory_orchestrator = MemoryOrchestrator(db)

            # Update all memory layers
            update_results = memory_orchestrator.update_memory(
                relationship_id=state.relationship_id,
                message_original=state.message_original,
                translation_result=state.translation_result,
            )

            # Store memory update results in state
            # This could be used for metrics later
            memory_update_info = {
                "updated_at": update_results.get("updates", {}),
                "status": "success" if "error" not in update_results else "partial",
            }

            return {
                "metrics_updates": state.metrics_updates + [memory_update_info],
                "step_history": state.step_history + ["update_memory_indexes"],
            }
        except Exception as e:
            # Non-blocking: log error but continue
            return {
                "error": f"Memory indexing failed (non-blocking): {str(e)}",
                "step_history": state.step_history + ["update_memory_indexes"],
            }

    return update_memory_indexes

