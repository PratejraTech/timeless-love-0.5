"""Validation node for graph execution."""

from typing import Any

from ....engine.translation import TranslationEngine
from ..state import TranslationState


def create_validation_node(translation_engine: TranslationEngine) -> callable:
    """Create validation node with dependencies.

    Args:
        translation_engine: Translation engine instance

    Returns:
        Validation node function
    """

    def validation_node(state: TranslationState) -> dict[str, Any]:
        """Node for validating translation quality.

        Args:
            state: Current graph state

        Returns:
            Updated state dictionary
        """
        if not state.translation or not state.message_original:
            return {
                "error": "Missing translation or original message for validation",
                "error_step": "validation",
                "step_history": state.step_history + ["validation"],
            }

        try:
            # Validate meaning preservation
            meaning_score = translation_engine.preserve_meaning(
                state.message_original.content, state.translation.content
            )

            # Validate emotion preservation
            emotion_score = translation_engine.preserve_emotion(
                state.message_original.content, state.translation.content
            )

            # Update translation metadata with scores
            if state.translation.translation_metadata:
                state.translation.translation_metadata.update(
                    {
                        "meaning_preservation_score": meaning_score,
                        "emotion_preservation_score": emotion_score,
                    }
                )

            return {
                "translation": state.translation,
                "step_history": state.step_history + ["validation"],
            }
        except Exception as e:
            return {
                "error": str(e),
                "error_step": "validation",
                "step_history": state.step_history + ["validation"],
            }

    return validation_node

