"""Persist original and translation node for graph execution."""

from typing import Any

from sqlalchemy.orm import Session

from ..state import TranslationState


def create_persist_original_and_translation_node(db: Session) -> callable:
    """Create persist original and translation node with dependencies.

    Args:
        db: Database session

    Returns:
        Persist original and translation node function
    """

    def persist_original_and_translation(state: TranslationState) -> dict[str, Any]:
        """Node for persisting original message and translation.

        Args:
            state: Current graph state

        Returns:
            Updated state dictionary
        """
        if not state.translation_result:
            return {
                "error": "Translation result not available for persistence",
                "error_step": "persist_original_and_translation",
                "step_history": state.step_history + ["persist_original_and_translation"],
            }

        # Ensure message_original is persisted
        if state.message_original:
            from ....repositories import MessageOriginalRepository

            message_repo = MessageOriginalRepository(db)
            # Check if already persisted
            persisted = message_repo.get(state.message_original.id)
            if not persisted:
                # Persist if not already persisted
                from ....models.schemas import MessageOriginalCreate

                message_create = MessageOriginalCreate(
                    interaction_id=state.interaction_id,
                    content=state.message_original.content,
                    content_type=state.message_original.content_type,
                    language_code=state.message_original.language_code,
                    metadata=state.message_original.metadata,
                )
                message_repo.create_from_schema(message_create)

        # Persist translation result
        try:
            from ....models.schemas import MessageTranslationCreate
            from ....repositories import MessageTranslationRepository

            translation_repo = MessageTranslationRepository(db)

            # Check if already persisted
            persisted = translation_repo.get(state.translation_result.id) if state.translation_result.id else None

            if not persisted:
                # Create translation from result
                translation_create = MessageTranslationCreate(
                    message_original_id=state.translation_result.message_original_id,
                    to_role_profile_id=state.translation_result.to_role_profile_id,
                    content=state.translation_result.content,
                    content_type=state.translation_result.content_type,
                    language_code=state.translation_result.language_code,
                    translation_metadata=state.translation_result.translation_metadata,
                )
                persisted_translation = translation_repo.create_from_schema(translation_create)

                return {
                    "translation_result": persisted_translation,
                    "step_history": state.step_history + ["persist_original_and_translation"],
                }

            return {
                "translation_result": persisted,
                "step_history": state.step_history + ["persist_original_and_translation"],
            }
        except Exception as e:
            return {
                "error": str(e),
                "error_step": "persist_original_and_translation",
                "step_history": state.step_history + ["persist_original_and_translation"],
            }

    return persist_original_and_translation

