"""Validate tone preservation."""

from typing import Optional

from ..translation import TranslationEngine


class ToneValidator:
    """Validates that tone is preserved in translation."""

    def __init__(self, translation_engine: TranslationEngine):
        """Initialize tone validator.

        Args:
            translation_engine: Translation engine instance
        """
        self.translation_engine = translation_engine

    def validate_tone(
        self, original_content: str, translated_content: str, threshold: float = 0.6
    ) -> dict:
        """Validate tone preservation.

        Args:
            original_content: Original content
            translated_content: Translated content
            threshold: Minimum score for acceptance

        Returns:
            Validation result dictionary
        """
        # Use emotion preservation as proxy for tone
        score = self.translation_engine.preserve_emotion(original_content, translated_content)

        return {
            "score": score,
            "threshold": threshold,
            "passes": score >= threshold,
            "message": "Tone preserved" if score >= threshold else "Tone preservation below threshold",
        }

    def should_reject(self, original_content: str, translated_content: str) -> bool:
        """Determine if translation should be rejected.

        Args:
            original_content: Original content
            translated_content: Translated content

        Returns:
            True if translation should be rejected
        """
        validation = self.validate_tone(original_content, translated_content)
        return not validation["passes"]

