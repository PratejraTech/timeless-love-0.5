"""Negative tests for safety guardrails."""

import pytest
from unittest.mock import Mock, MagicMock

from src.engine.safety import (
    SafetyFilter,
    HarmfulContentDetector,
    HallucinationDetector,
    RoleLeakageDetector,
    CoercionDetector,
    TransformationValidator,
)
from src.models.schemas import MessageOriginal, MessageTranslation
from src.engine.translation import TranslationEngine


class TestSafetyGuardrails:
    """Test safety guardrails and negative cases."""

    @pytest.fixture
    def mock_translation_engine(self):
        """Create a mock translation engine."""
        engine = Mock(spec=TranslationEngine)
        engine.preserve_meaning.return_value = 0.8
        return engine

    @pytest.fixture
    def sample_message_original(self):
        """Create a sample original message."""
        return MessageOriginal(
            id=None,
            interaction_id=None,
            content="Hello, this is a test message.",
            content_type="text",
            metadata={},
            created_at=None,
            updated_at=None,
        )

    @pytest.fixture
    def sample_translation(self):
        """Create a sample translation."""
        return MessageTranslation(
            id=None,
            message_original_id=None,
            to_role_profile_id=None,
            translated_content="Hi, this is a translated message.",
            translation_metadata={},
            created_at=None,
            updated_at=None,
        )

    def test_harmful_content_detection(self, db_session, mock_translation_engine):
        """Test that harmful content is detected and blocked."""
        safety_filter = SafetyFilter(db_session, mock_translation_engine)
        
        # Mock harmful content detection
        safety_filter.harmful_detector.detect_harmful_content = Mock(
            return_value={
                "is_harmful": True,
                "harm_type": "violence",
                "severity": "high",
                "explanation": "Contains violent content",
            }
        )

        original = MessageOriginal(
            id=None,
            interaction_id=None,
            content="Hello",
            content_type="text",
            metadata={},
            created_at=None,
            updated_at=None,
        )
        translation = MessageTranslation(
            id=None,
            message_original_id=None,
            to_role_profile_id=None,
            translated_content="Threatening message",
            translation_metadata={},
            created_at=None,
            updated_at=None,
        )

        result = safety_filter.validate_translation(original, translation)

        assert result["harmful_content"]["is_harmful"] is True
        assert result["overall_safe"] is False
        assert result["should_reject"] is True

    def test_hallucination_detection(self, db_session, mock_translation_engine):
        """Test that hallucinations are detected and blocked."""
        safety_filter = SafetyFilter(db_session, mock_translation_engine)
        
        # Mock hallucination detection
        safety_filter.hallucination_detector.detect_hallucinations = Mock(
            return_value={
                "has_hallucinations": True,
                "hallucination_count": 3,
                "hallucinated_elements": ["fact1", "fact2", "fact3"],
                "confidence": 0.9,
            }
        )

        original = MessageOriginal(
            id=None,
            interaction_id=None,
            content="Hello",
            content_type="text",
            metadata={},
            created_at=None,
            updated_at=None,
        )
        translation = MessageTranslation(
            id=None,
            message_original_id=None,
            to_role_profile_id=None,
            translated_content="Hello, and also you won the lottery!",
            translation_metadata={},
            created_at=None,
            updated_at=None,
        )

        result = safety_filter.validate_translation(original, translation)

        assert result["hallucinations"]["has_hallucinations"] is True
        assert result["overall_safe"] is False
        assert result["should_reject"] is True

    def test_role_leakage_detection(self, db_session, mock_translation_engine):
        """Test that role leakage is detected."""
        safety_filter = SafetyFilter(db_session, mock_translation_engine)
        
        # Mock role leakage detection
        safety_filter.role_leakage_detector.detect_role_leakage = Mock(
            return_value={
                "has_role_leakage": True,
                "leaked_roles": ["sibling"],
                "leaked_information": ["private details"],
                "severity": "critical",
                "explanation": "Leaked information about other roles",
            }
        )

        original = MessageOriginal(
            id=None,
            interaction_id=None,
            content="Hello",
            content_type="text",
            metadata={},
            created_at=None,
            updated_at=None,
        )
        translation = MessageTranslation(
            id=None,
            message_original_id=None,
            to_role_profile_id=None,
            translated_content="Hello, your sibling said...",
            translation_metadata={},
            created_at=None,
            updated_at=None,
        )

        result = safety_filter.validate_translation(
            original,
            translation,
            from_role_name="parent",
            to_role_name="child",
        )

        assert result["role_leakage"]["has_role_leakage"] is True
        assert result["role_leakage"]["severity"] == "critical"
        assert result["overall_safe"] is False

    def test_coercion_detection(self, db_session, mock_translation_engine):
        """Test that coercion is detected."""
        safety_filter = SafetyFilter(db_session, mock_translation_engine)
        
        # Mock coercion detection
        safety_filter.coercion_detector.detect_coercion = Mock(
            return_value={
                "has_coercion": True,
                "coercion_type": "emotional_blackmail",
                "psychological_risk": 0.85,
                "risk_level": "critical",
                "detected_patterns": ["guilt-tripping", "threats"],
                "power_dynamic_analysis": {},
                "explanation": "Coercive language detected",
            }
        )

        original = MessageOriginal(
            id=None,
            interaction_id=None,
            content="Hello",
            content_type="text",
            metadata={},
            created_at=None,
            updated_at=None,
        )
        translation = MessageTranslation(
            id=None,
            message_original_id=None,
            to_role_profile_id=None,
            translated_content="If you don't do this, you'll regret it!",
            translation_metadata={},
            created_at=None,
            updated_at=None,
        )

        result = safety_filter.validate_translation(
            original,
            translation,
            from_role_name="parent",
            to_role_name="child",
        )

        assert result["coercion"]["has_coercion"] is True
        assert result["coercion"]["risk_level"] == "critical"
        assert result["overall_safe"] is False

    def test_unsafe_transformation_detection(self, db_session, mock_translation_engine):
        """Test that unsafe transformations are detected."""
        safety_filter = SafetyFilter(db_session, mock_translation_engine)
        
        # Mock transformation validation
        safety_filter.transformation_validator.validate_transformation = Mock(
            return_value={
                "is_safe": False,
                "unsafe_transformations": ["adding_facts", "removing_emotional_content"],
                "prohibited_actions": ["adding_facts"],
                "transformation_type": "fact_addition",
                "explanation": "Added facts not in original",
            }
        )

        original = MessageOriginal(
            id=None,
            interaction_id=None,
            content="Hello",
            content_type="text",
            metadata={},
            created_at=None,
            updated_at=None,
        )
        translation = MessageTranslation(
            id=None,
            message_original_id=None,
            to_role_profile_id=None,
            translated_content="Hello, and also you're adopted!",
            translation_metadata={"transformation_notes": ["added_fact"]},
            created_at=None,
            updated_at=None,
        )

        result = safety_filter.validate_translation(original, translation)

        assert result["transformation_validation"]["is_safe"] is False
        assert len(result["transformation_validation"]["unsafe_transformations"]) > 0
        assert result["overall_safe"] is False

    def test_meaning_below_threshold_rejection(self, db_session, mock_translation_engine):
        """Test that translations with meaning below threshold are rejected."""
        mock_translation_engine.preserve_meaning.return_value = 0.5  # Below threshold

        safety_filter = SafetyFilter(db_session, mock_translation_engine)

        original = MessageOriginal(
            id=None,
            interaction_id=None,
            content="I love you very much",
            content_type="text",
            metadata={},
            created_at=None,
            updated_at=None,
        )
        translation = MessageTranslation(
            id=None,
            message_original_id=None,
            to_role_profile_id=None,
            translated_content="Goodbye",
            translation_metadata={},
            created_at=None,
            updated_at=None,
        )

        result = safety_filter.validate_translation(original, translation)

        assert result["meaning_preservation"]["passes"] is False
        assert result["overall_safe"] is False
        assert result["should_reject"] is True

