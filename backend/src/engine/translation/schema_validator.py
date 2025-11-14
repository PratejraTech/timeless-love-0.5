"""Validate translations against Pydantic schemas."""

from typing import Any

from pydantic import BaseModel, ValidationError

from ...models.schemas import MessageTranslation, MessageTranslationCreate


class SchemaValidator:
    """Validates translations against Pydantic schemas."""

    @staticmethod
    def validate_translation(
        translation_data: dict, schema: type[BaseModel] = MessageTranslationCreate
    ) -> BaseModel:
        """Validate translation data against schema.

        Args:
            translation_data: Translation data dictionary
            schema: Pydantic schema to validate against

        Returns:
            Validated schema instance

        Raises:
            ValidationError: If validation fails
        """
        try:
            return schema.model_validate(translation_data)
        except ValidationError as e:
            raise ValueError(f"Translation validation failed: {e}") from e

    @staticmethod
    def validate_content_not_empty(content: str) -> str:
        """Validate that content is not empty.

        Args:
            content: Content to validate

        Returns:
            Validated content

        Raises:
            ValueError: If content is empty
        """
        if not content or not content.strip():
            raise ValueError("Translation content cannot be empty")
        return content.strip()

    @staticmethod
    def validate_metadata(metadata: dict) -> dict:
        """Validate translation metadata.

        Args:
            metadata: Metadata dictionary

        Returns:
            Validated metadata
        """
        # Ensure required metadata fields
        validated = metadata.copy() if metadata else {}
        
        # Add validation timestamp if not present
        if "validated_at" not in validated:
            from datetime import datetime
            validated["validated_at"] = datetime.utcnow().isoformat()

        return validated

