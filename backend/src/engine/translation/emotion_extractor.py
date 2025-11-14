"""Extract emotional signals."""

from typing import Optional

from pydantic import BaseModel, Field

from .llm_client import LLMClient


class ExtractedEmotion(BaseModel):
    """Extracted emotional signals from message."""

    sentiment: str = Field(description="Overall sentiment (positive, negative, neutral, mixed)")
    intensity: float = Field(ge=0.0, le=1.0, description="Emotional intensity 0.0-1.0")
    primary_emotions: list[str] = Field(default_factory=list, description="Primary emotions detected")
    emotional_triggers: list[str] = Field(default_factory=list, description="Emotional triggers")
    needs_softening: bool = Field(default=False, description="Whether message needs softening")
    needs_grounding: bool = Field(default=False, description="Whether message needs grounding/reassurance")


class EmotionExtractor:
    """Extracts emotional signals from messages."""

    def __init__(self, llm_client: LLMClient):
        """Initialize emotion extractor.

        Args:
            llm_client: LLM client for emotion extraction
        """
        self.llm_client = llm_client

    def extract(self, content: str, context: Optional[dict] = None) -> ExtractedEmotion:
        """Extract emotional signals from message content.

        Args:
            content: Message content
            context: Optional context dictionary

        Returns:
            ExtractedEmotion with all emotional signals
        """
        system_prompt = """You are an emotional analysis system. Analyze the message and identify:
1. Overall sentiment
2. Emotional intensity (0.0-1.0)
3. Primary emotions present
4. Emotional triggers
5. Whether the message needs softening (harsh language)
6. Whether the message needs grounding (reassurance)

Return a structured response with these emotional signals."""

        prompt = f"""Analyze the emotional content of the following message:

Message: {content}

{f"Context: {context}" if context else ""}

Identify sentiment, intensity, primary emotions, triggers, and whether softening or grounding is needed."""

        try:
            result = self.llm_client.generate_structured(
                prompt=prompt,
                system_prompt=system_prompt,
                response_schema=ExtractedEmotion,
            )
            return result
        except Exception:
            # Fallback to neutral
            return ExtractedEmotion(
                sentiment="neutral",
                intensity=0.5,
                primary_emotions=[],
                emotional_triggers=[],
                needs_softening=False,
                needs_grounding=False,
            )

