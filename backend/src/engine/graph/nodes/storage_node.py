"""Storage node for graph execution."""

from typing import Any

from sqlalchemy.orm import Session

from ..state import TranslationState


def create_storage_node(db: Session) -> callable:
    """Create storage node with dependencies.

    Args:
        db: Database session

    Returns:
        Storage node function
    """

    def storage_node(state: TranslationState) -> dict[str, Any]:
        """Node for storing translation (already stored by translation engine).

        Args:
            state: Current graph state

        Returns:
            Updated state dictionary
        """
        # Translation is already stored by TranslationEngine.translate()
        # This node is for any additional storage or post-processing

        return {
            "step_history": state.step_history + ["storage"],
        }

    return storage_node

