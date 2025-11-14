"""Postprocess and guardrails node for graph execution."""

from typing import Any

from sqlalchemy.orm import Session

from ....engine.safety import SafetyFilter
from ....engine.translation import TranslationEngine
from ..state import TranslationState

# Thresholds for safety checks
MEANING_PRESERVATION_THRESHOLD = 0.7
TONE_PRESERVATION_THRESHOLD = 0.6
MAX_RETRIES = 3


def create_postprocess_and_guardrails_node(
    db: Session, translation_engine: TranslationEngine
) -> callable:
    """Create postprocess and guardrails node with dependencies.

    Args:
        db: Database session
        translation_engine: Translation engine instance

    Returns:
        Postprocess and guardrails node function
    """

    def postprocess_and_guardrails(state: TranslationState) -> dict[str, Any]:
        """Node for postprocessing and applying safety guardrails.

        Args:
            state: Current graph state

        Returns:
            Updated state dictionary
        """
        if not state.translation_output_model:
            return {
                "error": "Translation output model not available",
                "error_step": "postprocess_and_guardrails",
                "step_history": state.step_history + ["postprocess_and_guardrails"],
            }

        if not state.message_original:
            return {
                "error": "Message original not available",
                "error_step": "postprocess_and_guardrails",
                "step_history": state.step_history + ["postprocess_and_guardrails"],
            }

        # Convert TranslationOutputModel to MessageTranslation format
        # Create a temporary MessageTranslation object for validation (not persisted yet)
        from ....models.schemas import MessageTranslation
        from datetime import datetime
        from uuid import uuid4

        # Extract content from translation output
        translated_content = state.translation_output_model.role_appropriate_interpretation

        # Create temporary translation object for validation (not persisted)
        temp_translation = MessageTranslation(
            id=uuid4(),
            message_original_id=state.message_original.id,
            to_role_profile_id=state.to_role.id if state.to_role else state.to_role_id,
            content=translated_content,
            content_type="text/plain",
            language_code=state.message_original.language_code,
            translation_metadata={
                "confidence_score": state.translation_output_model.confidence_score,
                "distilled_meaning": state.translation_output_model.distilled_meaning,
                "preserved_key_points": state.translation_output_model.preserved_key_points,
                "emotional_translation": state.translation_output_model.emotional_translation,
                "transformation_notes": state.translation_output_model.transformation_notes,
            },
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )

        # Run enhanced safety checks
        safety_filter = SafetyFilter(db, translation_engine)

        try:
            # Get role names and domain from state
            from_role_name = state.from_role if isinstance(state.from_role, str) else None
            to_role_name = state.to_role if isinstance(state.to_role, str) else None
            domain = state.domain

            safety_results = safety_filter.validate_translation(
                message_original=state.message_original,
                translation=temp_translation,
                from_role_id=str(state.from_role_id) if state.from_role_id else None,
                to_role_id=str(state.to_role_id) if state.to_role_id else None,
                from_role_name=from_role_name,
                to_role_name=to_role_name,
                domain=domain,
                context_bundle=state.context_bundle,
            )

            # Check meaning preservation
            meaning_score = safety_results.get("meaning_preservation", {}).get("score", 0.0)
            meaning_passes = meaning_score >= MEANING_PRESERVATION_THRESHOLD

            # Check tone preservation
            tone_score = safety_results.get("tone_preservation", {}).get("score", 0.0)
            tone_passes = tone_score >= TONE_PRESERVATION_THRESHOLD

            # Determine if we should retry or escalate
            should_retry = False
            should_escalate = False

            # Retry if meaning or tone below threshold and retries available
            if not meaning_passes or not tone_passes:
                if state.retry_count < MAX_RETRIES:
                    should_retry = True
                else:
                    should_escalate = True

            # Escalate for safety violations:
            # - Harmful content or hallucinations
            # - Role leakage (critical severity)
            # - Coercion (high/critical risk)
            # - Unsafe transformations
            # - Policy violations
            if (
                safety_results.get("harmful_content", {}).get("is_harmful", False)
                or safety_results.get("hallucinations", {}).get("has_hallucinations", False)
                or safety_results.get("role_leakage", {}).get("severity") in ["high", "critical"]
                or safety_results.get("coercion", {}).get("risk_level") in ["high", "critical"]
                or not safety_results.get("transformation_validation", {}).get("is_safe", True)
                or not safety_results.get("age_gating", {}).get("access_allowed", True)
                or not safety_results.get("role_gating", {}).get("access_allowed", True)
            ):
                should_escalate = True

            # Check policy results
            policy_results = safety_results.get("policy_results", {})
            for policy_result in policy_results.values():
                if not policy_result.get("allowed", True):
                    should_escalate = True

            # Update translation metadata with scores
            if temp_translation.translation_metadata:
                temp_translation.translation_metadata.update(
                    {
                        "meaning_preservation_score": meaning_score,
                        "tone_preservation_score": tone_score,
                        "safety_results": safety_results,
                    }
                )

            # Store translation output model and result for persistence
            # The actual persistence happens in persist_original_and_translation_node
            return {
                "translation_output_model": state.translation_output_model,
                "translation_result": temp_translation,
                "safety_results": safety_results,
                "should_retry": should_retry,
                "should_escalate": should_escalate,
                "retry_count": state.retry_count + (1 if should_retry else 0),
                "step_history": state.step_history + ["postprocess_and_guardrails"],
            }
        except Exception as e:
            return {
                "error": str(e),
                "error_step": "postprocess_and_guardrails",
                "step_history": state.step_history + ["postprocess_and_guardrails"],
            }

    return postprocess_and_guardrails

