"""Universal translation input/output schemas."""

from typing import Optional

from pydantic import BaseModel, Field


class TranslationInputModel(BaseModel):
    """Universal translation input schema for LLM."""

    original_text: str = Field(..., description="Original message content")
    author_metadata: dict = Field(..., description="Author role profile metadata")
    target_role_metadata: dict = Field(..., description="Target role profile metadata")
    situational_context: dict = Field(
        ..., description="Immediate context (conversation, recent messages)"
    )
    relationship_context: dict = Field(..., description="Relationship-level context")
    preserved_points: list[str] = Field(
        default_factory=list, description="Key points that must be preserved"
    )
    emotional_markers: dict = Field(
        default_factory=dict, description="Emotional profile (sentiment, intensity, triggers)"
    )
    media_references: list[dict] = Field(
        default_factory=list, description="Associated media assets"
    )
    domain_context: dict = Field(
        default_factory=dict, description="Domain-specific context from plugin"
    )
    translation_config: dict = Field(
        default_factory=dict, description="Translation parameters (tone, style, etc.)"
    )


class TranslationOutputModel(BaseModel):
    """Universal translation output schema from LLM."""

    role_appropriate_interpretation: str = Field(
        ..., description="Main translated content"
    )
    distilled_meaning: str = Field(..., description="Core meaning summary")
    preserved_key_points: list[str] = Field(
        default_factory=list, description="Points successfully preserved"
    )
    emotional_translation: dict = Field(
        default_factory=dict, description="Emotional content in translation"
    )
    actionable_insights: Optional[list[str]] = Field(
        None, description="Suggested actions/insights"
    )
    safety_aligned_tone: str = Field(
        default="neutral", description="Tone classification"
    )
    summary_and_options: Optional[dict] = Field(
        None, description="Summary with optional response suggestions"
    )
    transformation_notes: Optional[list[str]] = Field(
        None, description="Notes about transformations made"
    )
    confidence_score: float = Field(
        default=0.8, ge=0.0, le=1.0, description="Translation confidence (0.0-1.0)"
    )

