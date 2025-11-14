"""Universal system prompt template builder for translation."""

from typing import Optional

from ...domains.base import DomainPlugin
from ...models.schemas import RoleProfile
from .schemas import TranslationInputModel


class TranslationPromptBuilder:
    """Builder for universal translation prompts."""

    def __init__(self, domain_plugin: Optional[DomainPlugin] = None):
        """Initialize prompt builder.

        Args:
            domain_plugin: Optional domain plugin for domain-specific additions
        """
        self.domain_plugin = domain_plugin

    def build_system_prompt(
        self,
        from_role: Optional[RoleProfile] = None,
        to_role: Optional[RoleProfile] = None,
        direction: Optional[str] = None,
    ) -> str:
        """Build system prompt, using domain-specific prompt if available.

        Args:
            from_role: From role profile (for direction detection)
            to_role: To role profile (for direction detection)
            direction: Translation direction (optional)

        Returns:
            System prompt string
        """
        # Try to get domain-specific prompt first
        if self.domain_plugin and from_role and to_role:
            domain_prompt = self.domain_plugin.get_system_prompt(
                from_role, to_role, direction
            )
            if domain_prompt:
                return domain_prompt

        # Fall back to generic prompt
        return self._build_generic_system_prompt()

    def _build_generic_system_prompt(self) -> str:
        """Build generic system prompt (default implementation).

        Returns:
            Generic system prompt string
        """
        prompt = """You are a bidirectional relational translation engine.
Your task is to translate messages between roles while preserving meaning, intent, and emotional content.

Key Requirements:
1. MEANING PRESERVATION
   - Preserve all factual information from the original message
   - Maintain core intent and purpose
   - Keep all must-preserve points intact
   - Do not add information not present in the original
   - Do not omit critical information

2. TONE CALIBRATION
   - Adapt language and tone for the target role's communication style
   - Respect role preferences for formality, directness, and style
   - Maintain appropriate register based on relationship context
   - Ensure tone is suitable for the target role's expectations

3. EMOTIONAL ACCURACY
   - Preserve emotional truth and intensity
   - Maintain sentiment and emotional markers
   - Respect emotional triggers and sensitivities
   - Balance emotional preservation with role-appropriate expression

4. PROHIBITED TRANSFORMATIONS
   - Do NOT invent facts, events, or details not in the original
   - Do NOT change the core message or intent
   - Do NOT remove critical information
   - Do NOT add personal opinions or judgments
   - Do NOT sanitize or censor legitimate emotional content

5. JSON-ONLY OUTPUT
   - You MUST output ONLY valid JSON
   - Do NOT include markdown formatting
   - Do NOT include explanations outside the JSON structure
   - The output must match the TranslationOutputModel schema exactly

6. SCHEMA ENFORCEMENT
   - All fields in TranslationOutputModel must be present
   - role_appropriate_interpretation: The main translated content (required)
   - distilled_meaning: Core meaning summary (required)
   - preserved_key_points: List of preserved points (required, can be empty)
   - emotional_translation: Emotional content dict (required)
   - confidence_score: Value between 0.0 and 1.0 (required)
"""

        # Add domain-specific instructions if plugin provided
        if self.domain_plugin:
            domain_instructions = f"""

DOMAIN-SPECIFIC REQUIREMENTS:
Domain: {self.domain_plugin.domain_name}
Follow domain-specific translation patterns.
"""
            prompt += domain_instructions

        return prompt

    def build_user_prompt(self, translation_input: TranslationInputModel) -> str:
        """Build user prompt from translation input.

        Args:
            translation_input: Translation input model

        Returns:
            User prompt string
        """
        prompt = f"""Translate the following message:

ORIGINAL MESSAGE:
{translation_input.original_text}

AUTHOR METADATA:
Role: {translation_input.author_metadata.get('role_name', 'Unknown')}
Domain: {translation_input.author_metadata.get('domain', 'Unknown')}

TARGET ROLE METADATA:
Role: {translation_input.target_role_metadata.get('role_name', 'Unknown')}
Domain: {translation_input.target_role_metadata.get('domain', 'Unknown')}

PRESERVED POINTS (must be included in translation):
{chr(10).join(f'- {point}' for point in translation_input.preserved_points) if translation_input.preserved_points else 'None specified'}

EMOTIONAL MARKERS:
{self._format_emotional_markers(translation_input.emotional_markers)}

SITUATIONAL CONTEXT:
{self._format_dict(translation_input.situational_context)}

RELATIONSHIP CONTEXT:
{self._format_dict(translation_input.relationship_context)}

TRANSLATION CONFIG:
{self._format_dict(translation_input.translation_config)}

MEDIA REFERENCES:
{len(translation_input.media_references)} media item(s) associated with this message.

Generate a translation that preserves meaning and emotional content while adapting for the target role.
Return a JSON object matching the TranslationOutputModel schema."""

        return prompt

    def _format_emotional_markers(self, markers: dict) -> str:
        """Format emotional markers for prompt.

        Args:
            markers: Emotional markers dict

        Returns:
            Formatted string
        """
        if not markers:
            return "None specified"
        lines = []
        for key, value in markers.items():
            lines.append(f"  {key}: {value}")
        return "\n".join(lines)

    def _format_dict(self, data: dict, indent: int = 2) -> str:
        """Format dictionary for prompt.

        Args:
            data: Dictionary to format
            indent: Indentation level

        Returns:
            Formatted string
        """
        if not data:
            return "None specified"
        lines = []
        for key, value in data.items():
            if isinstance(value, dict):
                lines.append(f"{' ' * indent}{key}:")
                lines.append(self._format_dict(value, indent + 2))
            elif isinstance(value, list):
                lines.append(f"{' ' * indent}{key}: {', '.join(str(v) for v in value)}")
            else:
                lines.append(f"{' ' * indent}{key}: {value}")
        return "\n".join(lines)

