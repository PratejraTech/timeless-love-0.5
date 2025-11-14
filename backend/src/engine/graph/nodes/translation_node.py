"""Translation node for graph execution."""

from typing import Any

from sqlalchemy.orm import Session

from ....domains.base import DomainPlugin
from ....engine.translation import TranslationEngine
from ..state import TranslationState


def create_translation_node(
    db: Session, domain_plugins: dict[str, DomainPlugin], model: str = "gpt-4"
) -> callable:
    """Create translation node with dependencies.

    Args:
        db: Database session
        domain_plugins: Domain plugins dictionary
        model: LLM model to use

    Returns:
        Translation node function
    """

    def translation_node(state: TranslationState) -> dict[str, Any]:
        """Node for performing translation.

        Args:
            state: Current graph state

        Returns:
            Updated state dictionary
        """
        if not state.message_original or not state.from_role or not state.to_role:
            return {
                "error": "Missing required state for translation",
                "error_step": "translation",
                "step_history": state.step_history + ["translation"],
            }

        if not state.domain:
            return {
                "error": "Domain not determined",
                "error_step": "translation",
                "step_history": state.step_history + ["translation"],
            }

        # Get domain plugin
        domain_plugin = domain_plugins.get(state.domain)
        if not domain_plugin:
            return {
                "error": f"Domain plugin not found for domain: {state.domain}",
                "error_step": "translation",
                "step_history": state.step_history + ["translation"],
            }

        translation_engine = TranslationEngine(db, model=model)

        try:
            translation = translation_engine.translate(
                message_original=state.message_original,
                from_role_profile=state.from_role,
                to_role_profile=state.to_role,
                domain_plugin=domain_plugin,
            )

            return {
                "translation": translation,
                "step_history": state.step_history + ["translation"],
            }
        except Exception as e:
            return {
                "error": str(e),
                "error_step": "translation",
                "step_history": state.step_history + ["translation"],
            }

    return translation_node

