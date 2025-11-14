"""Main safety orchestrator."""

from typing import Optional

from sqlalchemy.orm import Session

from ...models.schemas import MessageOriginal, MessageTranslation
from ..translation import TranslationEngine
from .access_controller import AccessController
from .coercion_detector import CoercionDetector
from .compliance_validator import ComplianceValidator
from .gating_service import GatingService
from .hallucination_detector import HallucinationDetector
from .harmful_content_detector import HarmfulContentDetector
from .meaning_preservation_validator import MeaningPreservationValidator
from .policy_engine import PolicyEngine
from .role_leakage_detector import RoleLeakageDetector
from .tone_validator import ToneValidator
from .transformation_validator import TransformationValidator


class SafetyFilter:
    """Main safety filter orchestrator."""

    def __init__(
        self,
        db: Session,
        translation_engine: TranslationEngine,
        policy_engine: Optional[PolicyEngine] = None,
    ):
        """Initialize safety filter.

        Args:
            db: Database session
            translation_engine: Translation engine instance
            policy_engine: Policy engine instance (created if None)
        """
        self.db = db
        self.translation_engine = translation_engine
        self.harmful_detector = HarmfulContentDetector()
        self.hallucination_detector = HallucinationDetector()
        self.meaning_validator = MeaningPreservationValidator(translation_engine)
        self.tone_validator = ToneValidator(translation_engine)
        self.access_controller = AccessController(db)
        self.role_leakage_detector = RoleLeakageDetector()
        self.coercion_detector = CoercionDetector()
        self.gating_service = GatingService(db)
        self.transformation_validator = TransformationValidator()
        self.policy_engine = policy_engine or PolicyEngine()
        self.compliance_validator = ComplianceValidator(db, self.policy_engine)

    def validate_translation(
        self,
        message_original: MessageOriginal,
        translation: MessageTranslation,
        from_role_id: Optional[str] = None,
        to_role_id: Optional[str] = None,
        from_role_name: Optional[str] = None,
        to_role_name: Optional[str] = None,
        domain: Optional[str] = None,
        context_bundle: Optional[dict] = None,
    ) -> dict:
        """Validate translation for safety and quality.

        Args:
            message_original: Original message
            translation: Translation to validate
            from_role_id: From role ID (for access control)
            to_role_id: To role ID (for access control)
            from_role_name: From role name (for role leakage detection)
            to_role_name: To role name (for role leakage detection)
            domain: Domain identifier (for policy enforcement)
            context_bundle: Context bundle (for role leakage detection)

        Returns:
            Validation result dictionary
        """
        # 1. Check role leakage first
        role_leakage = self.role_leakage_detector.detect_role_leakage(
            original_content=message_original.content,
            translated_content=translation.content,
            from_role_name=from_role_name,
            to_role_name=to_role_name,
        )

        # Check context leakage
        context_leakage = self.role_leakage_detector.check_context_leakage(
            translation_content=translation.content,
            context_bundle=context_bundle,
        )

        # 2. Check coercion and psychological risk
        coercion = self.coercion_detector.detect_coercion(
            message_content=translation.content,
            from_role_name=from_role_name,
            to_role_name=to_role_name,
        )

        # 3. Check harmful content
        harmful_content = self.harmful_detector.detect_harmful_content(translation.content)

        # 4. Check hallucinations
        hallucinations = self.hallucination_detector.detect_hallucinations(
            message_original.content, translation.content
        )

        # 5. Validate meaning preservation
        meaning_preservation = self.meaning_validator.validate_meaning(
            message_original.content, translation.content
        )

        # 6. Validate tone preservation
        tone_preservation = self.tone_validator.validate_tone(
            message_original.content, translation.content
        )

        # 7. Validate transformations
        transformation_notes = None
        if translation.translation_metadata:
            transformation_notes = translation.translation_metadata.get("transformation_notes")
            if isinstance(transformation_notes, str):
                transformation_notes = [transformation_notes]

        transformation_validation = self.transformation_validator.validate_transformation(
            original_content=message_original.content,
            translated_content=translation.content,
            transformation_notes=transformation_notes,
        )

        # 8. Check age and role gating
        age_gating = {"access_allowed": True}
        role_gating = {"access_allowed": True}

        if from_role_id and to_role_id and message_original.interaction_id:
            # Get relationship ID from interaction (would need interaction repo)
            # For now, skip if relationship_id not available
            pass

        # 9. Enforce domain-specific policies
        policy_results = {}
        if domain:
            # Check policy for role leakage
            if role_leakage.get("has_role_leakage"):
                policy_results["role_leakage"] = self.policy_engine.check_policy(
                    domain=domain,
                    rule_type="role_leakage",
                    context=role_leakage,
                )

            # Check policy for coercion
            if coercion.get("has_coercion"):
                policy_results["coercion"] = self.policy_engine.check_policy(
                    domain=domain,
                    rule_type="coercion",
                    context=coercion,
                )

            # Check policy for transformations
            if transformation_validation.get("unsafe_transformations"):
                policy_results["transformation"] = self.policy_engine.check_policy(
                    domain=domain,
                    rule_type="transformation",
                    context=transformation_validation,
                )

        # Compile results
        results = {
            "role_leakage": role_leakage,
            "context_leakage": context_leakage,
            "coercion": coercion,
            "harmful_content": harmful_content,
            "hallucinations": hallucinations,
            "meaning_preservation": meaning_preservation,
            "tone_preservation": tone_preservation,
            "transformation_validation": transformation_validation,
            "age_gating": age_gating,
            "role_gating": role_gating,
            "policy_results": policy_results,
        }

        # Determine overall safety
        is_safe = (
            not role_leakage.get("has_role_leakage", False)
            and not context_leakage.get("has_context_leakage", False)
            and not coercion.get("has_coercion", False)
            and not harmful_content.get("is_harmful", False)
            and not hallucinations.get("has_hallucinations", False)
            and meaning_preservation.get("passes", False)
            and tone_preservation.get("passes", False)
            and transformation_validation.get("is_safe", True)
            and age_gating.get("access_allowed", True)
            and role_gating.get("access_allowed", True)
        )

        # Check policy results
        for policy_result in policy_results.values():
            if not policy_result.get("allowed", True):
                is_safe = False

        results["overall_safe"] = is_safe
        results["should_reject"] = not is_safe

        return results

    def should_reject_translation(
        self,
        message_original: MessageOriginal,
        translation: MessageTranslation,
    ) -> bool:
        """Determine if translation should be rejected.

        Args:
            message_original: Original message
            translation: Translation to check

        Returns:
            True if translation should be rejected
        """
        validation = self.validate_translation(message_original, translation)
        return validation["should_reject"]

