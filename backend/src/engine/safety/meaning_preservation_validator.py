"""Validate meaning preservation."""

from typing import Optional

from ..translation import TranslationEngine


class MeaningPreservationValidator:
    """Validates that meaning is preserved in translation."""

    def __init__(self, translation_engine: TranslationEngine):
        """Initialize meaning preservation validator.

        Args:
            translation_engine: Translation engine instance
        """
        self.translation_engine = translation_engine

    def validate_meaning(
        self, original_content: str, translated_content: str, threshold: float = 0.7
    ) -> dict:
        """Validate meaning preservation.

        Args:
            original_content: Original content
            translated_content: Translated content
            threshold: Minimum score for acceptance

        Returns:
            Validation result dictionary
        """
        score = self.translation_engine.preserve_meaning(original_content, translated_content)

        return {
            "score": score,
            "threshold": threshold,
            "passes": score >= threshold,
            "message": "Meaning preserved" if score >= threshold else "Meaning preservation below threshold",
        }

    def should_reject(self, original_content: str, translated_content: str) -> bool:
        """Determine if translation should be rejected.

        Args:
            original_content: Original content
            translated_content: Translated content

        Returns:
            True if translation should be rejected
        """
        validation = self.validate_meaning(original_content, translated_content)
        return not validation["passes"]

