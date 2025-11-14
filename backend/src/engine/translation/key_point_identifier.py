"""Identify must-preserve key points."""

from typing import Optional

from pydantic import BaseModel, Field

from .llm_client import LLMClient


class KeyPoints(BaseModel):
    """Key points that must be preserved."""

    factual_points: list[str] = Field(default_factory=list, description="Factual information to preserve")
    emotional_points: list[str] = Field(default_factory=list, description="Emotional content to preserve")
    relational_points: list[str] = Field(default_factory=list, description="Relationship-relevant points")
    values_points: list[str] = Field(default_factory=list, description="Values or beliefs expressed")
    action_points: list[str] = Field(default_factory=list, description="Actions or requests")


class KeyPointIdentifier:
    """Identifies key points that must be preserved in translation."""

    def __init__(self, llm_client: LLMClient):
        """Initialize key point identifier.

        Args:
            llm_client: LLM client for key point identification
        """
        self.llm_client = llm_client

    def identify(self, content: str, context: Optional[dict] = None) -> KeyPoints:
        """Identify key points from message content.

        Args:
            content: Message content
            context: Optional context dictionary

        Returns:
            KeyPoints with all identified key points
        """
        system_prompt = """You are a key point identification system. Analyze the message and identify:
1. Factual points: Specific facts, events, or information
2. Emotional points: Emotional content, feelings, or sentiments
3. Relational points: Relationship-relevant information
4. Values points: Values, beliefs, or principles expressed
5. Action points: Actions, requests, or commitments

These points must be preserved in translation."""

        prompt = f"""Identify key points in the following message that must be preserved:

Message: {content}

{f"Context: {context}" if context else ""}

Categorize key points into factual, emotional, relational, values, and action points."""

        try:
            result = self.llm_client.generate_structured(
                prompt=prompt,
                system_prompt=system_prompt,
                response_schema=KeyPoints,
            )
            return result
        except Exception:
            # Fallback: use entire content as key point
            return KeyPoints(
                factual_points=[content],
                emotional_points=[],
                relational_points=[],
                values_points=[],
                action_points=[],
            )

