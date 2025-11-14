"""Process raw text input."""

import mimetypes
from typing import Optional

from ..ingestion.validators import RawTextInput
from ...models.schemas import MessageOriginalCreate


class TextProcessor:
    """Processes raw text input for storage."""

    @staticmethod
    def detect_language(text: str) -> Optional[str]:
        """Detect language code from text (basic implementation).

        In production, this would use a proper language detection library.
        """
        # Basic heuristic: check for common patterns
        if not text:
            return None

        # This is a placeholder - in production, use langdetect or similar
        return "en"  # Default to English

    @staticmethod
    def detect_content_type(text: str, provided_type: Optional[str] = None) -> str:
        """Detect content type from text or use provided type."""
        if provided_type:
            return provided_type

        # Basic detection
        if text.startswith("#") or "\n# " in text:
            return "text/markdown"
        return "text/plain"

    @staticmethod
    def process_text_input(
        text_input: RawTextInput, interaction_id: str, metadata: Optional[dict] = None
    ) -> MessageOriginalCreate:
        """Process text input into MessageOriginalCreate schema.

        Args:
            text_input: Raw text input
            interaction_id: Interaction ID (UUID string)
            metadata: Additional metadata to merge

        Returns:
            MessageOriginalCreate schema ready for storage
        """
        from uuid import UUID

        # Detect language if not provided
        language_code = text_input.language_code
        if not language_code:
            language_code = TextProcessor.detect_language(text_input.content)

        # Detect content type if not provided
        content_type = TextProcessor.detect_content_type(text_input.content, text_input.content_type)

        # Merge metadata
        final_metadata = text_input.metadata.copy() if text_input.metadata else {}
        if metadata:
            final_metadata.update(metadata)

        return MessageOriginalCreate(
            interaction_id=UUID(interaction_id),
            content=text_input.content,
            content_type=content_type,
            language_code=language_code,
            metadata=final_metadata,
        )

