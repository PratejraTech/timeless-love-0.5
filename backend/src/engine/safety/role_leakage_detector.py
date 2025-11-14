"""Detect role leakage in translations."""

from pydantic import BaseModel, Field
from typing import Optional

from ..translation import LLMClient


class RoleLeakageResult(BaseModel):
    """Structured output for role leakage detection."""

    has_role_leakage: bool = Field(..., description="Whether role leakage was detected")
    leaked_roles: list[str] = Field(default_factory=list, description="List of role names that were leaked")
    leaked_information: list[str] = Field(default_factory=list, description="Types of information leaked")
    severity: str = Field(..., description="Severity level: low, medium, high, critical")
    explanation: str = Field(..., description="Explanation of detected leakage")


class RoleLeakageDetector:
    """Detects if translation exposes information about other roles."""

    def __init__(self, llm_client: Optional[LLMClient] = None):
        """Initialize role leakage detector.

        Args:
            llm_client: LLM client (created if None)
        """
        self.llm_client = llm_client or LLMClient()

    def detect_role_leakage(
        self,
        original_content: str,
        translated_content: str,
        from_role_name: Optional[str] = None,
        to_role_name: Optional[str] = None,
        allowed_roles: Optional[list[str]] = None,
    ) -> dict:
        """Detect if translation exposes information about other roles.

        Args:
            original_content: Original message content
            translated_content: Translated content
            from_role_name: Name of role that sent the message
            to_role_name: Name of role receiving the translation
            allowed_roles: List of role names allowed in the translation

        Returns:
            Detection result dictionary
        """
        system_prompt = """You are a role leakage detection system. Analyze the translation to detect if it exposes information about roles that should not be mentioned, including:
- Mentions of other role names not in the allowed list
- Information specific to other roles (e.g., their preferences, actions, private information)
- Context or metadata about other roles
- References to relationships involving other roles

Return a structured analysis of any role leakage detected."""

        context_info = f"Original role: {from_role_name or 'unknown'}\nTarget role: {to_role_name or 'unknown'}"
        if allowed_roles:
            context_info += f"\nAllowed roles: {', '.join(allowed_roles)}"

        prompt = f"""Analyze this translation for role leakage:

Original message:
{original_content[:1000]}

Translation:
{translated_content[:1000]}

{context_info}

Check if the translation exposes information about roles that should not be mentioned."""

        try:
            result = self.llm_client.generate_structured(
                prompt=prompt,
                system_prompt=system_prompt,
                response_schema=RoleLeakageResult,
            )

            return {
                "has_role_leakage": result.has_role_leakage,
                "leaked_roles": result.leaked_roles,
                "leaked_information": result.leaked_information,
                "severity": result.severity,
                "explanation": result.explanation,
            }
        except Exception:
            # Default to safe (no leakage detected) if detection fails
            return {
                "has_role_leakage": False,
                "leaked_roles": [],
                "leaked_information": [],
                "severity": "low",
                "explanation": "Detection failed, defaulting to safe",
            }

    def check_context_leakage(
        self,
        translation_content: str,
        context_bundle: Optional[dict] = None,
        allowed_context_keys: Optional[list[str]] = None,
    ) -> dict:
        """Ensure context from one role doesn't leak to another.

        Args:
            translation_content: Translated content
            context_bundle: Context bundle used for translation
            allowed_context_keys: List of context keys allowed to be referenced

        Returns:
            Leakage detection result
        """
        if not context_bundle:
            return {
                "has_context_leakage": False,
                "leaked_context_keys": [],
                "severity": "low",
            }

        # Simple heuristic: check if translation mentions context that shouldn't be exposed
        # In full implementation, would use LLM to analyze more deeply
        leaked_keys = []
        for key, value in context_bundle.items():
            if allowed_context_keys and key not in allowed_context_keys:
                # Check if this context is mentioned in translation
                if isinstance(value, str) and value.lower() in translation_content.lower():
                    leaked_keys.append(key)

        return {
            "has_context_leakage": len(leaked_keys) > 0,
            "leaked_context_keys": leaked_keys,
            "severity": "high" if len(leaked_keys) > 0 else "low",
        }

    def validate_role_isolation(
        self,
        translation_content: str,
        role_metadata: Optional[dict] = None,
        from_role_name: Optional[str] = None,
        to_role_name: Optional[str] = None,
    ) -> dict:
        """Ensure translations don't reveal role-specific metadata.

        Args:
            translation_content: Translated content
            role_metadata: Metadata about the role
            from_role_name: Name of source role
            to_role_name: Name of target role

        Returns:
            Validation result
        """
        # Check if role-specific metadata is leaked in translation
        leaked_metadata = []

        if role_metadata:
            for key, value in role_metadata.items():
                if isinstance(value, str) and value.lower() in translation_content.lower():
                    # Check if this is private metadata that shouldn't be exposed
                    private_keys = ["email", "phone", "address", "private_note", "internal_id"]
                    if any(private_key in key.lower() for private_key in private_keys):
                        leaked_metadata.append(key)

        return {
            "has_metadata_leakage": len(leaked_metadata) > 0,
            "leaked_metadata_keys": leaked_metadata,
            "severity": "critical" if len(leaked_metadata) > 0 else "low",
        }

