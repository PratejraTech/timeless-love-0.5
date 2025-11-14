"""Build translator input node for graph execution."""

from typing import Any

from sqlalchemy.orm import Session

from ....domains.base import DomainPlugin
from ....engine.translation.schemas import TranslationInputModel
from ..state import TranslationState


def create_build_translator_input_node(
    db: Session, domain_plugins: dict[str, DomainPlugin]
) -> callable:
    """Create build translator input node with dependencies.

    Args:
        db: Database session
        domain_plugins: Domain plugins dictionary

    Returns:
        Build translator input node function
    """

    def build_translator_input(state: TranslationState) -> dict[str, Any]:
        """Node for building structured translation input.

        Args:
            state: Current graph state

        Returns:
            Updated state dictionary
        """
        if not state.message_original or not state.from_role or not state.to_role:
            return {
                "error": "Missing required state for building translator input",
                "error_step": "build_translator_input",
                "step_history": state.step_history + ["build_translator_input"],
            }

        if not state.context_bundle:
            return {
                "error": "Context bundle not available",
                "error_step": "build_translator_input",
                "step_history": state.step_history + ["build_translator_input"],
            }

        if not state.domain:
            return {
                "error": "Domain not determined",
                "error_step": "build_translator_input",
                "step_history": state.step_history + ["build_translator_input"],
            }

        # Get domain plugin
        domain_plugin = domain_plugins.get(state.domain)
        if not domain_plugin:
            return {
                "error": f"Domain plugin not found for domain: {state.domain}",
                "error_step": "build_translator_input",
                "step_history": state.step_history + ["build_translator_input"],
            }

        try:
            # Extract preserved points and emotional markers from message metadata
            message_metadata = state.message_original.metadata or {}
            preserved_points = message_metadata.get("preserved_points", [])
            emotional_markers = message_metadata.get("emotional_markers", {})

            # Get domain-specific context
            domain_context = domain_plugin.get_translation_context(
                state.message_original, state.from_role, state.to_role
            )

            # Build author metadata
            from_role_metadata = state.from_role.role_metadata or {}
            author_metadata = {
                "role_id": str(state.from_role.id),
                "role_name": state.from_role.role_name,
                "domain": state.from_role.domain,
                "metadata": from_role_metadata,
            }

            # Build target role metadata
            to_role_metadata = state.to_role.role_metadata or {}
            target_role_metadata = {
                "role_id": str(state.to_role.id),
                "role_name": state.to_role.role_name,
                "domain": state.to_role.domain,
                "metadata": to_role_metadata,
            }

            # Extract situational context from context_bundle
            situational_context = {
                "conversation": state.context_bundle.get("conversation", {}),
                "recent_messages": state.context_bundle.get("conversation", {}),
            }

            # Extract relationship context
            relationship_context = state.context_bundle.get("relationship", {})

            # Extract media references if any
            media_references = []
            if state.interaction:
                # In a full implementation, we'd fetch MediaAssets for this interaction
                # For now, placeholder
                media_references = []

            # Build translation config
            translation_config = {
                "direction": state.direction,
                "domain": state.domain,
                "from_role_preferences": state.context_bundle.get("from_role", {}).get(
                    "preferences", {}
                ),
                "to_role_preferences": state.context_bundle.get("to_role", {}).get(
                    "preferences", {}
                ),
            }

            # Create TranslationInputModel
            translation_input = TranslationInputModel(
                original_text=state.message_original.content,
                author_metadata=author_metadata,
                target_role_metadata=target_role_metadata,
                situational_context=situational_context,
                relationship_context=relationship_context,
                preserved_points=preserved_points,
                emotional_markers=emotional_markers,
                media_references=media_references,
                domain_context=domain_context,
                translation_config=translation_config,
            )

            return {
                "translation_input_model": translation_input,
                "step_history": state.step_history + ["build_translator_input"],
            }
        except Exception as e:
            return {
                "error": str(e),
                "error_step": "build_translator_input",
                "step_history": state.step_history + ["build_translator_input"],
            }

    return build_translator_input

