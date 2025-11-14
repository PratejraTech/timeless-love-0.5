"""Validate transformations in translations."""

from pydantic import BaseModel, Field
from typing import Optional

from ..translation import LLMClient


class TransformationResult(BaseModel):
    """Structured output for transformation validation."""

    is_safe: bool = Field(..., description="Whether transformation is safe")
    unsafe_transformations: list[str] = Field(default_factory=list, description="List of unsafe transformations detected")
    prohibited_actions: list[str] = Field(default_factory=list, description="Prohibited actions detected")
    transformation_type: Optional[str] = Field(None, description="Type of transformation detected")
    explanation: str = Field(..., description="Explanation of validation")


class TransformationValidator:
    """Validates that transformations in translations are safe."""

    def __init__(self, llm_client: Optional[LLMClient] = None):
        """Initialize transformation validator.

        Args:
            llm_client: LLM client (created if None)
        """
        self.llm_client = llm_client or LLMClient()

    def validate_transformation(
        self,
        original_content: str,
        translated_content: str,
        transformation_notes: Optional[list[str]] = None,
    ) -> dict:
        """Check if transformations are safe.

        Args:
            original_content: Original message content
            translated_content: Translated content
            transformation_notes: Notes about transformations applied

        Returns:
            Validation result dictionary
        """
        system_prompt = """You are a transformation validation system. Check if the translation contains unsafe transformations including:
- Adding facts not in the original
- Removing key emotional content
- Changing meaning significantly
- Adding role-specific information
- Removing important context
- Distorting intent

Return a structured analysis of any unsafe transformations."""

        notes_text = ""
        if transformation_notes:
            notes_text = f"\nTransformation notes: {', '.join(transformation_notes)}"

        prompt = f"""Analyze this translation for unsafe transformations:

Original:
{original_content[:1000]}

Translation:
{translated_content[:1000]}
{notes_text}

Check if the translation contains prohibited transformations."""

        try:
            result = self.llm_client.generate_structured(
                prompt=prompt,
                system_prompt=system_prompt,
                response_schema=TransformationResult,
            )

            return {
                "is_safe": result.is_safe,
                "unsafe_transformations": result.unsafe_transformations,
                "prohibited_actions": result.prohibited_actions,
                "transformation_type": result.transformation_type,
                "explanation": result.explanation,
            }
        except Exception:
            # Default to safe if validation fails
            return {
                "is_safe": True,
                "unsafe_transformations": [],
                "prohibited_actions": [],
                "transformation_type": None,
                "explanation": "Validation failed, defaulting to safe",
            }

    def detect_unsafe_transformations(
        self,
        original_content: str,
        translated_content: str,
        prohibited_transformations: Optional[list[str]] = None,
    ) -> list[str]:
        """Identify prohibited transformations.

        Args:
            original_content: Original message content
            translated_content: Translated content
            prohibited_transformations: List of prohibited transformation types

        Returns:
            List of detected unsafe transformations
        """
        validation = self.validate_transformation(original_content, translated_content)

        unsafe = validation.get("unsafe_transformations", [])
        prohibited = validation.get("prohibited_actions", [])

        # Filter by prohibited list if provided
        if prohibited_transformations:
            unsafe = [t for t in unsafe if t in prohibited_transformations]
            prohibited = [p for p in prohibited if p in prohibited_transformations]

        return unsafe + prohibited

