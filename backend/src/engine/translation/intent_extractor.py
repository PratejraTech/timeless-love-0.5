"""Extract explicit and implicit intents."""

from typing import Optional

from pydantic import BaseModel, Field

from .llm_client import LLMClient


class ExtractedIntent(BaseModel):
    """Extracted intent from message."""

    explicit_intents: list[str] = Field(default_factory=list, description="Explicitly stated intents")
    implicit_intents: list[str] = Field(default_factory=list, description="Implicitly inferred intents")
    goals: list[str] = Field(default_factory=list, description="Communication goals")
    must_preserve_points: list[str] = Field(
        default_factory=list, description="Key points that must be preserved"
    )


class IntentExtractor:
    """Extracts explicit and implicit intents from messages."""

    def __init__(self, llm_client: LLMClient):
        """Initialize intent extractor.

        Args:
            llm_client: LLM client for intent extraction
        """
        self.llm_client = llm_client

    def extract(self, content: str, context: Optional[dict] = None) -> ExtractedIntent:
        """Extract intents from message content.

        Args:
            content: Message content
            context: Optional context dictionary

        Returns:
            ExtractedIntent with all identified intents
        """
        system_prompt = """You are an intent extraction system. Analyze the message and identify:
1. Explicit intents: What the sender directly states they want
2. Implicit intents: What the sender likely wants but doesn't state directly
3. Goals: The overall communication goals
4. Must preserve points: Key information, feelings, or facts that must be preserved in translation

Return a structured response with these categories."""

        prompt = f"""Analyze the following message and extract intents:

Message: {content}

{f"Context: {context}" if context else ""}

Identify explicit intents, implicit intents, communication goals, and key points that must be preserved."""

        try:
            result = self.llm_client.generate_structured(
                prompt=prompt,
                system_prompt=system_prompt,
                response_schema=ExtractedIntent,
            )
            return result
        except Exception:
            # Fallback to basic extraction
            return ExtractedIntent(
                explicit_intents=[],
                implicit_intents=[],
                goals=[],
                must_preserve_points=[content[:100]],  # Use first 100 chars as fallback
            )

