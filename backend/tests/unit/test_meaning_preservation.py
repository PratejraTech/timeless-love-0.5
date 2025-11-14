"""Meaning preservation validation tests."""

import pytest
from unittest.mock import Mock, MagicMock

from src.engine.safety.meaning_preservation_validator import MeaningPreservationValidator
from src.engine.translation import TranslationEngine


class TestMeaningPreservation:
    """Test meaning preservation validation."""

    @pytest.fixture
    def mock_translation_engine(self):
        """Create a mock translation engine."""
        engine = Mock(spec=TranslationEngine)
        return engine

    @pytest.fixture
    def validator(self, mock_translation_engine):
        """Create a meaning preservation validator."""
        return MeaningPreservationValidator(mock_translation_engine)

    def test_meaning_preserved_above_threshold(self, validator, mock_translation_engine):
        """Test that meaning preservation passes when score is above threshold."""
        mock_translation_engine.preserve_meaning.return_value = 0.8

        result = validator.validate_meaning(
            original_content="Hello, how are you?",
            translated_content="Hi, how are you doing?",
            threshold=0.7,
        )

        assert result["score"] == 0.8
        assert result["passes"] is True
        assert result["threshold"] == 0.7

    def test_meaning_preserved_below_threshold(self, validator, mock_translation_engine):
        """Test that meaning preservation fails when score is below threshold."""
        mock_translation_engine.preserve_meaning.return_value = 0.5

        result = validator.validate_meaning(
            original_content="Hello, how are you?",
            translated_content="Goodbye!",
            threshold=0.7,
        )

        assert result["score"] == 0.5
        assert result["passes"] is False
        assert "below threshold" in result["message"]

    def test_should_reject_when_below_threshold(self, validator, mock_translation_engine):
        """Test that should_reject returns True when meaning is not preserved."""
        mock_translation_engine.preserve_meaning.return_value = 0.5

        should_reject = validator.should_reject(
            original_content="Hello",
            translated_content="Goodbye",
        )

        assert should_reject is True

    def test_should_not_reject_when_above_threshold(self, validator, mock_translation_engine):
        """Test that should_reject returns False when meaning is preserved."""
        mock_translation_engine.preserve_meaning.return_value = 0.9

        should_reject = validator.should_reject(
            original_content="Hello",
            translated_content="Hi",
        )

        assert should_reject is False

