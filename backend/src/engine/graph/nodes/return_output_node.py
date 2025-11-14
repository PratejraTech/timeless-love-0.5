"""Return output node for graph execution."""

from typing import Any

from ..state import TranslationState


def return_output(state: TranslationState) -> dict[str, Any]:
    """Node for finalizing and returning output.

    Args:
        state: Current graph state

    Returns:
        Updated state dictionary
    """
    # Finalize translation_result
    # Prepare final output structure
    # Mark execution complete

    # Ensure translation_result is set (use translation if translation_result is not set)
    if not state.translation_result and state.translation:
        state.translation_result = state.translation

    return {
        "step_history": state.step_history + ["return_output"],
    }

