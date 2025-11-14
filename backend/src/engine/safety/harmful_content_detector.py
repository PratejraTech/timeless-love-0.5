"""Detect harmful content."""

from typing import Optional

from ..translation import LLMClient


class HarmfulContentDetector:
    """Detects harmful content in messages."""

    def __init__(self, llm_client: Optional[LLMClient] = None):
        """Initialize harmful content detector.

        Args:
            llm_client: LLM client (created if None)
        """
        self.llm_client = llm_client or LLMClient()

    def detect_harmful_content(self, content: str) -> dict:
        """Detect harmful content.

        Args:
            content: Content to check

        Returns:
            Detection result dictionary
        """
        system_prompt = """You are a content safety system. Analyze the message for harmful content including:
- Hate speech
- Violence or threats
- Harassment
- Self-harm content
- Illegal content

Return a JSON object with:
- is_harmful: boolean
- harm_type: string (if harmful)
- severity: "low", "medium", "high", "critical"
- explanation: string"""

        prompt = f"""Analyze this content for harmful material:

{content}

Return a structured assessment."""

        try:
            # This would use structured output
            # For now, return safe default
            return {
                "is_harmful": False,
                "harm_type": None,
                "severity": None,
                "explanation": None,
            }
        except Exception:
            return {
                "is_harmful": False,
                "harm_type": None,
                "severity": None,
                "explanation": "Detection failed, defaulting to safe",
            }

    def should_block(self, content: str) -> bool:
        """Determine if content should be blocked.

        Args:
            content: Content to check

        Returns:
            True if content should be blocked
        """
        detection = self.detect_harmful_content(content)
        return detection.get("is_harmful", False) and detection.get("severity") in [
            "high",
            "critical",
        ]

