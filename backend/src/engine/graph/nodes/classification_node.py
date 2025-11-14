"""Classification node for graph execution."""

from typing import Any

from sqlalchemy.orm import Session

from ....engine.classification import Classifier
from ....domains.base import DomainPlugin
from ..state import TranslationState


def create_classify_domain_and_direction_node(
    db: Session, domain_plugins: dict[str, DomainPlugin]
) -> callable:
    """Create classification node with dependencies.

    Args:
        db: Database session
        domain_plugins: Domain plugins dictionary

    Returns:
        Classification node function
    """

    def classify_domain_and_direction(state: TranslationState) -> dict[str, Any]:
        """Node for classifying message (domain, roles, direction, schema).

        Args:
            state: Current graph state

        Returns:
            Updated state dictionary
        """
        classifier = Classifier(db, domain_plugins)

        # Get message original
        if not state.message_original:
            from ....repositories import MessageOriginalRepository

            message_repo = MessageOriginalRepository(db)
            if state.message_original_id:
                state.message_original = message_repo.get(state.message_original_id)

        if not state.message_original:
            return {
                "error": "Message original not found",
                "error_step": "classify_domain_and_direction",
                "step_history": state.step_history + ["classify_domain_and_direction"],
            }

        # Classify
        try:
            classification_result = classifier.classify(
                state.message_original,
                interaction_id=state.interaction_id,
                from_role_id=state.from_role_id,
                to_role_id=state.to_role_id,
            )

            return {
                "domain": classification_result.domain,
                "from_role": classification_result.from_role,
                "to_role": classification_result.to_role,
                "direction": classification_result.direction.value,
                "schema_config": classification_result.schema_config,
                "interaction": classification_result.interaction,
                "step_history": state.step_history + ["classify_domain_and_direction"],
            }
        except Exception as e:
            return {
                "error": str(e),
                "error_step": "classify_domain_and_direction",
                "step_history": state.step_history + ["classify_domain_and_direction"],
            }

    return classify_domain_and_direction

