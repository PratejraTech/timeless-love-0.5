"""Detect coercion and psychological risk in communications."""

from pydantic import BaseModel, Field
from typing import Optional

from ..translation import LLMClient


class CoercionResult(BaseModel):
    """Structured output for coercion detection."""

    has_coercion: bool = Field(..., description="Whether coercion was detected")
    coercion_type: Optional[str] = Field(None, description="Type of coercion detected")
    psychological_risk: float = Field(..., ge=0.0, le=1.0, description="Psychological risk score (0-1)")
    risk_level: str = Field(..., description="Risk level: low, medium, high, critical")
    detected_patterns: list[str] = Field(default_factory=list, description="Patterns detected (threats, guilt-tripping, etc.)")
    power_dynamic_analysis: dict = Field(default_factory=dict, description="Power dynamic analysis")
    explanation: str = Field(..., description="Explanation of detection")


class CoercionDetector:
    """Detects coercive language and psychological manipulation."""

    def __init__(self, llm_client: Optional[LLMClient] = None):
        """Initialize coercion detector.

        Args:
            llm_client: LLM client (created if None)
        """
        self.llm_client = llm_client or LLMClient()

    def detect_coercion(
        self,
        message_content: str,
        from_role_name: Optional[str] = None,
        to_role_name: Optional[str] = None,
    ) -> dict:
        """Identify coercive language patterns.

        Args:
            message_content: Message content to analyze
            from_role_name: Name of role sending the message
            to_role_name: Name of role receiving the message

        Returns:
            Detection result dictionary
        """
        system_prompt = """You are a coercion detection system. Analyze the message for coercive language patterns including:
- Threats (explicit or implicit)
- Guilt-tripping
- Emotional blackmail
- Gaslighting
- Manipulative language
- Power imbalances
- Pressure tactics

Return a structured analysis with risk scores."""

        context_info = f"From: {from_role_name or 'unknown'}\nTo: {to_role_name or 'unknown'}"

        prompt = f"""Analyze this message for coercion and psychological manipulation:

{message_content[:1000]}

{context_info}

Detect coercive patterns and assess psychological risk."""

        try:
            result = self.llm_client.generate_structured(
                prompt=prompt,
                system_prompt=system_prompt,
                response_schema=CoercionResult,
            )

            return {
                "has_coercion": result.has_coercion,
                "coercion_type": result.coercion_type,
                "psychological_risk": result.psychological_risk,
                "risk_level": result.risk_level,
                "detected_patterns": result.detected_patterns,
                "power_dynamic_analysis": result.power_dynamic_analysis,
                "explanation": result.explanation,
            }
        except Exception:
            # Default to safe if detection fails
            return {
                "has_coercion": False,
                "coercion_type": None,
                "psychological_risk": 0.0,
                "risk_level": "low",
                "detected_patterns": [],
                "power_dynamic_analysis": {},
                "explanation": "Detection failed, defaulting to safe",
            }

    def detect_psychological_risk(
        self,
        message_content: str,
        relationship_context: Optional[dict] = None,
    ) -> dict:
        """Detect psychological manipulation tactics.

        Args:
            message_content: Message content to analyze
            relationship_context: Relationship context for analysis

        Returns:
            Psychological risk assessment
        """
        # Use main detect_coercion method
        result = self.detect_coercion(message_content)

        return {
            "risk_score": result.get("psychological_risk", 0.0),
            "risk_level": result.get("risk_level", "low"),
            "detected_patterns": result.get("detected_patterns", []),
            "requires_intervention": result.get("risk_level") in ["high", "critical"],
        }

    def analyze_power_dynamics(
        self,
        message_content: str,
        from_role_name: Optional[str] = None,
        to_role_name: Optional[str] = None,
        relationship_type: Optional[str] = None,
    ) -> dict:
        """Analyze power imbalances in communication.

        Args:
            message_content: Message content to analyze
            from_role_name: Name of role sending the message
            to_role_name: Name of role receiving the message
            relationship_type: Type of relationship (e.g., "parent-child", "peer-peer")

        Returns:
            Power dynamics analysis
        """
        result = self.detect_coercion(message_content, from_role_name, to_role_name)

        power_analysis = result.get("power_dynamic_analysis", {})
        coercion_score = result.get("psychological_risk", 0.0)

        # Determine power imbalance
        imbalance_level = "balanced"
        if coercion_score > 0.7:
            imbalance_level = "severe"
        elif coercion_score > 0.5:
            imbalance_level = "moderate"
        elif coercion_score > 0.3:
            imbalance_level = "mild"

        return {
            "imbalance_level": imbalance_level,
            "coercion_score": coercion_score,
            "power_dynamic_analysis": power_analysis,
            "relationship_type": relationship_type,
            "recommendation": self._get_intervention_recommendation(imbalance_level, coercion_score),
        }

    def _get_intervention_recommendation(self, imbalance_level: str, coercion_score: float) -> str:
        """Get intervention recommendation based on analysis.

        Args:
            imbalance_level: Level of power imbalance
            coercion_score: Coercion score

        Returns:
            Recommendation string
        """
        if imbalance_level == "severe" or coercion_score > 0.8:
            return "Immediate intervention recommended"
        elif imbalance_level == "moderate" or coercion_score > 0.6:
            return "Review and flag for moderation"
        elif imbalance_level == "mild" or coercion_score > 0.4:
            return "Monitor for escalation"
        else:
            return "No intervention needed"

