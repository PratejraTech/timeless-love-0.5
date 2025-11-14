"""Implements TranslationEngine abstract class."""

from typing import Optional
from uuid import UUID

from pydantic import BaseModel
from sqlalchemy.orm import Session

from ...domains.base import DomainPlugin, TranslationEngine as BaseTranslationEngine
from ...models.schemas import (
    MessageOriginal,
    MessageTranslation,
    MessageTranslationCreate,
    RoleProfile,
)
from ...repositories import MessageTranslationRepository
from .emotion_extractor import EmotionExtractor
from .intent_extractor import IntentExtractor
from .key_point_identifier import KeyPointIdentifier
from .llm_client import LLMClient
from .prompt_builder import TranslationPromptBuilder
from .schema_validator import SchemaValidator
from .schemas import TranslationInputModel, TranslationOutputModel


class TranslationOutput(BaseModel):
    """Structured translation output schema."""

    content: str
    content_type: str = "text/plain"
    language_code: Optional[str] = None
    translation_metadata: dict


class TranslationEngine(BaseTranslationEngine):
    """Concrete implementation of TranslationEngine using OpenAI."""

    def __init__(
        self,
        db: Session,
        llm_client: Optional[LLMClient] = None,
        model: str = "gpt-4",
    ):
        """Initialize translation engine.

        Args:
            db: Database session
            llm_client: LLM client (created if None)
            model: Model to use for translation
        """
        self.db = db
        self.llm_client = llm_client or LLMClient(model=model)
        self.translation_repo = MessageTranslationRepository(db)
        self.intent_extractor = IntentExtractor(self.llm_client)
        self.emotion_extractor = EmotionExtractor(self.llm_client)
        self.key_point_identifier = KeyPointIdentifier(self.llm_client)
        self.schema_validator = SchemaValidator()

    def translate(
        self,
        message_original: MessageOriginal,
        from_role_profile: RoleProfile,
        to_role_profile: RoleProfile,
        domain_plugin: DomainPlugin,
    ) -> MessageTranslation:
        """Translate a message from one role to another.

        Args:
            message_original: The original message to translate
            from_role_profile: The role profile sending the message
            to_role_profile: The role profile receiving the translation
            domain_plugin: The domain plugin providing context

        Returns:
            A MessageTranslation object with the translated content
        """
        # Get domain context
        domain_context = domain_plugin.get_translation_context(
            message_original, from_role_profile, to_role_profile
        )

        # Extract intents
        intents = self.intent_extractor.extract(message_original.content, domain_context)

        # Extract emotions
        emotions = self.emotion_extractor.extract(message_original.content, domain_context)

        # Identify key points
        key_points = self.key_point_identifier.identify(message_original.content, domain_context)

        # Build translation prompts using TranslationPromptBuilder
        prompt_builder = TranslationPromptBuilder(domain_plugin=domain_plugin)
        
        # Detect direction for prompt selection
        direction = None
        if domain_plugin.domain_name == "timeless_love":
            # For timeless love, detect direction from role names
            from_role_name = from_role_profile.role_name.lower()
            to_role_name = to_role_profile.role_name.lower()
            if from_role_name in ["parent", "grandparent", "adult"]:
                if to_role_name in ["child", "grandchild"]:
                    direction = "parent_to_child"
            elif from_role_name in ["child", "grandchild"]:
                if to_role_name in ["parent", "grandparent", "adult", "adult_child"]:
                    direction = "child_to_parent"
        
        # Get system prompt (uses domain-specific prompt if available)
        system_prompt = prompt_builder.build_system_prompt(
            from_role=from_role_profile,
            to_role=to_role_profile,
            direction=direction,
        )

        # Build user prompt with extracted information
        prompt = f"""Translate the following message:

Original Message: {message_original.content}

Intents to preserve: {intents.goals}
Key points to preserve: {key_points.factual_points + key_points.emotional_points}
Emotional context: {emotions.sentiment} (intensity: {emotions.intensity})
Needs softening: {emotions.needs_softening}
Needs grounding: {emotions.needs_grounding}

Context: {domain_context}

Generate a translation that preserves meaning and emotional content while adapting for the target role."""

        # Generate translation
        translation_output = self.llm_client.generate_structured(
            prompt=prompt,
            system_prompt=system_prompt,
            response_schema=TranslationOutput,
        )

        # Validate translation
        self.schema_validator.validate_content_not_empty(translation_output.content)
        validated_metadata = self.schema_validator.validate_metadata(
            translation_output.translation_metadata
        )

        # Add extraction metadata
        validated_metadata.update(
            {
                "intents": intents.model_dump(),
                "emotions": emotions.model_dump(),
                "key_points": key_points.model_dump(),
                "model": self.llm_client.model,
            }
        )

        # Create translation record
        translation_create = MessageTranslationCreate(
            message_original_id=message_original.id,
            to_role_profile_id=to_role_profile.id,
            content=translation_output.content,
            content_type=translation_output.content_type,
            language_code=translation_output.language_code or message_original.language_code,
            translation_metadata=validated_metadata,
        )

        # Validate against schema
        self.schema_validator.validate_translation(translation_create.model_dump())

        # Store translation
        translation = self.translation_repo.create_from_schema(translation_create)

        return translation

    def translate_with_universal_schemas(
        self,
        translation_input: TranslationInputModel,
        domain_plugin: DomainPlugin,
    ) -> TranslationOutputModel:
        """Translate using universal schemas.

        Args:
            translation_input: Translation input model
            domain_plugin: Domain plugin providing context

        Returns:
            Translation output model
        """
        # Create prompt builder
        prompt_builder = TranslationPromptBuilder(domain_plugin=domain_plugin)

        # Build prompts (roles not available here, will fall back to generic prompt if needed)
        # Note: For direction-specific prompts, use the graph nodes which have access to RoleProfile objects
        system_prompt = prompt_builder.build_system_prompt(
            from_role=None,  # Not available in this method
            to_role=None,    # Not available in this method
            direction=None,
        )
        user_prompt = prompt_builder.build_user_prompt(translation_input)

        # Call LLM with structured output
        translation_output = self.llm_client.generate_structured(
            prompt=user_prompt,
            system_prompt=system_prompt,
            response_schema=TranslationOutputModel,
        )

        return translation_output

    def convert_output_to_message_translation(
        self,
        translation_output: TranslationOutputModel,
        message_original: MessageOriginal,
        to_role_profile: RoleProfile,
        metadata: Optional[dict] = None,
    ) -> MessageTranslation:
        """Convert TranslationOutputModel to MessageTranslation.

        Args:
            translation_output: Translation output model
            message_original: Original message
            to_role_profile: Target role profile
            metadata: Additional metadata

        Returns:
            MessageTranslation instance
        """
        # Build translation metadata
        translation_metadata = {
            "confidence_score": translation_output.confidence_score,
            "distilled_meaning": translation_output.distilled_meaning,
            "preserved_key_points": translation_output.preserved_key_points,
            "emotional_translation": translation_output.emotional_translation,
            "safety_aligned_tone": translation_output.safety_aligned_tone,
        }

        if translation_output.actionable_insights:
            translation_metadata["actionable_insights"] = translation_output.actionable_insights

        if translation_output.summary_and_options:
            translation_metadata["summary_and_options"] = translation_output.summary_and_options

        if translation_output.transformation_notes:
            translation_metadata["transformation_notes"] = translation_output.transformation_notes

        if metadata:
            translation_metadata.update(metadata)

        # Create translation record
        translation_create = MessageTranslationCreate(
            message_original_id=message_original.id,
            to_role_profile_id=to_role_profile.id,
            content=translation_output.role_appropriate_interpretation,
            content_type="text/plain",
            language_code=message_original.language_code,
            translation_metadata=translation_metadata,
        )

        # Validate against schema
        self.schema_validator.validate_translation(translation_create.model_dump())

        # Store translation
        translation = self.translation_repo.create_from_schema(translation_create)

        return translation

    def preserve_meaning(
        self,
        original_content: str,
        translated_content: str,
    ) -> float:
        """Assess how well meaning is preserved in translation.

        Args:
            original_content: The original message content
            translated_content: The translated message content

        Returns:
            A score between 0.0 and 1.0 indicating meaning preservation
        """
        system_prompt = """You are a meaning preservation assessor. Evaluate how well the translated message preserves the meaning of the original.

Return a score between 0.0 and 1.0 where:
- 1.0 = Perfect meaning preservation
- 0.5 = Partial meaning preservation
- 0.0 = No meaning preservation

Return only the numeric score."""

        prompt = f"""Original: {original_content}

Translation: {translated_content}

Rate meaning preservation on a scale of 0.0 to 1.0."""

        try:
            response = self.llm_client.generate_text(prompt=prompt, system_prompt=system_prompt)
            # Extract numeric score
            score = float(response.strip().split()[0])
            return max(0.0, min(1.0, score))  # Clamp to [0, 1]
        except Exception:
            return 0.5  # Default to neutral if assessment fails

    def preserve_emotion(
        self,
        original_content: str,
        translated_content: str,
    ) -> float:
        """Assess how well emotional content is preserved in translation.

        Args:
            original_content: The original message content
            translated_content: The translated message content

        Returns:
            A score between 0.0 and 1.0 indicating emotional accuracy
        """
        system_prompt = """You are an emotional accuracy assessor. Evaluate how well the translated message preserves the emotional content of the original.

Return a score between 0.0 and 1.0 where:
- 1.0 = Perfect emotional preservation
- 0.5 = Partial emotional preservation
- 0.0 = No emotional preservation

Return only the numeric score."""

        prompt = f"""Original: {original_content}

Translation: {translated_content}

Rate emotional preservation on a scale of 0.0 to 1.0."""

        try:
            response = self.llm_client.generate_text(prompt=prompt, system_prompt=system_prompt)
            # Extract numeric score
            score = float(response.strip().split()[0])
            return max(0.0, min(1.0, score))  # Clamp to [0, 1]
        except Exception:
            return 0.5  # Default to neutral if assessment fails

