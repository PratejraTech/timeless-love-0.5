"""End-to-end tests for TranslationEngine (domain-independent)."""

import pytest
from unittest.mock import Mock, patch
from datetime import datetime, timezone
from uuid import uuid4

from src.engine.translation import TranslationEngine, LLMClient
from src.engine.translation.schemas import TranslationInputModel, TranslationOutputModel
from src.domains.base import DomainPlugin
from src.models.schemas import RoleProfile


class MockDomainPlugin(DomainPlugin):
    """Mock domain plugin for domain-independent testing."""

    @property
    def domain_name(self) -> str:
        """Return the domain identifier."""
        return "test_domain"

    def validate_role_profile(self, role_profile: RoleProfile) -> bool:
        """Validate role profile."""
        return True

    def get_translation_context(
        self,
        message_original,
        from_role_profile: RoleProfile,
        to_role_profile: RoleProfile,
    ) -> dict:
        """Get translation context."""
        return {
            "domain": self.domain_name,
            "from_role": from_role_profile.role_name,
            "to_role": to_role_profile.role_name,
        }


class TestTranslationEngineE2E:
    """End-to-end tests for TranslationEngine (domain-independent)."""

    @pytest.fixture
    def mock_llm_client(self):
        """Create a mock LLM client."""
        client = Mock(spec=LLMClient)
        client.model = "gpt-4"
        return client

    @pytest.fixture
    def translation_engine(self, db_session, mock_llm_client):
        """Create a translation engine with mocked LLM client."""
        return TranslationEngine(db_session, llm_client=mock_llm_client)

    @pytest.fixture
    def domain_plugin(self):
        """Create a mock domain plugin."""
        return MockDomainPlugin()

    @pytest.fixture
    def sample_translation_input(self):
        """Create a sample translation input with all fields."""
        return TranslationInputModel(
            original_text="Hello, I'm writing to express my gratitude for everything you've done.",
            author_metadata={
                "role_name": "person_a",
                "domain": "test_domain",
                "age": 35,
                "communication_style": "formal",
            },
            target_role_metadata={
                "role_name": "person_b",
                "domain": "test_domain",
                "age": 30,
                "communication_style": "friendly",
            },
            situational_context={
                "recent_messages": [
                    "Thank you for your help yesterday",
                    "I really appreciate it",
                ],
                "conversation_tone": "grateful",
            },
            relationship_context={
                "relationship_duration": "2 years",
                "relationship_stage": "developing",
                "last_interaction": "yesterday",
            },
            preserved_points=[
                "gratitude expression",
                "acknowledgment of past actions",
                "emotional appreciation",
            ],
            emotional_markers={
                "sentiment": "grateful",
                "intensity": 0.8,
                "needs_softening": False,
                "needs_grounding": False,
                "emotional_triggers": [],
            },
            media_references=[
                {
                    "media_id": str(uuid4()),
                    "media_type": "image",
                    "caption": "Thank you card",
                }
            ],
            domain_context={
                "domain": "test_domain",
                "context_type": "general",
            },
            translation_config={
                "tone": "respectful",
                "formality": "medium",
                "preserve_emotion": True,
            },
        )

    @pytest.fixture
    def mock_translation_output(self):
        """Create a mock translation output."""
        return TranslationOutputModel(
            role_appropriate_interpretation=(
                "Hi there! I wanted to reach out and say thank you "
                "for all the wonderful things you've done. I'm really grateful."
            ),
            distilled_meaning="Expression of gratitude and appreciation for past actions",
            preserved_key_points=[
                "gratitude expression",
                "acknowledgment of past actions",
                "emotional appreciation",
            ],
            emotional_translation={
                "sentiment": "grateful",
                "intensity": 0.75,
                "tone": "warm",
            },
            actionable_insights=[
                "Message conveys strong appreciation",
                "Suitable for continuing positive relationship",
            ],
            safety_aligned_tone="respectful",
            summary_and_options={
                "summary": "Grateful message expressing appreciation",
                "response_suggestions": [
                    "Thank you for your kind words",
                    "I'm glad I could help",
                ],
            },
            transformation_notes=[
                "Maintained formal tone while making it more friendly",
                "Preserved all key emotional points",
            ],
            confidence_score=0.92,
        )

    def test_translation_engine_e2e_basic_flow(
        self, translation_engine, mock_llm_client, domain_plugin, sample_translation_input, mock_translation_output
    ):
        """Test basic end-to-end translation flow."""
        # Mock LLM response
        mock_llm_client.generate_structured.return_value = mock_translation_output

        # Execute translation
        result = translation_engine.translate_with_universal_schemas(
            sample_translation_input, domain_plugin
        )

        # Verify result
        assert isinstance(result, TranslationOutputModel)
        assert result.role_appropriate_interpretation == mock_translation_output.role_appropriate_interpretation
        assert result.confidence_score == 0.92
        assert len(result.preserved_key_points) == 3
        assert "gratitude expression" in result.preserved_key_points

        # Verify LLM was called
        mock_llm_client.generate_structured.assert_called_once()
        call_args = mock_llm_client.generate_structured.call_args
        assert call_args.kwargs["response_schema"] == TranslationOutputModel
        assert isinstance(call_args.kwargs["system_prompt"], str)
        assert isinstance(call_args.kwargs["prompt"], str)

        # Verify prompts contain expected content
        system_prompt = call_args.kwargs["system_prompt"]
        user_prompt = call_args.kwargs["prompt"]

        # Generic prompt should contain these elements
        assert "translation" in system_prompt.lower()
        assert "meaning" in system_prompt.lower() or "preserve" in system_prompt.lower()

        # User prompt should contain original text
        assert sample_translation_input.original_text in user_prompt
        assert "person_a" in user_prompt or sample_translation_input.author_metadata["role_name"] in user_prompt

    def test_translation_engine_e2e_with_all_fields(
        self, translation_engine, mock_llm_client, domain_plugin, sample_translation_input, mock_translation_output
    ):
        """Test end-to-end translation with all input fields populated."""
        # Mock LLM response
        mock_llm_client.generate_structured.return_value = mock_translation_output

        # Execute translation
        result = translation_engine.translate_with_universal_schemas(
            sample_translation_input, domain_plugin
        )

        # Verify all output fields are populated
        assert result.role_appropriate_interpretation is not None
        assert result.distilled_meaning is not None
        assert len(result.preserved_key_points) > 0
        assert result.emotional_translation is not None
        assert result.actionable_insights is not None
        assert result.safety_aligned_tone is not None
        assert result.summary_and_options is not None
        assert result.transformation_notes is not None
        assert 0.0 <= result.confidence_score <= 1.0

        # Verify LLM was called with complete input
        call_args = mock_llm_client.generate_structured.call_args
        user_prompt = call_args.kwargs["prompt"]

        # Verify user prompt contains all key input fields
        assert sample_translation_input.original_text in user_prompt
        assert "gratitude expression" in user_prompt or any(
            point in user_prompt for point in sample_translation_input.preserved_points
        )
        assert "grateful" in user_prompt.lower() or sample_translation_input.emotional_markers["sentiment"] in user_prompt

    def test_translation_engine_e2e_error_handling(
        self, translation_engine, mock_llm_client, domain_plugin, sample_translation_input
    ):
        """Test error handling when LLM fails."""
        # Mock LLM to raise exception
        mock_llm_client.generate_structured.side_effect = Exception("LLM API error")

        # Execute translation - should raise exception
        with pytest.raises(Exception) as exc_info:
            translation_engine.translate_with_universal_schemas(
                sample_translation_input, domain_plugin
            )

        assert "LLM API error" in str(exc_info.value)

        # Verify LLM was attempted
        mock_llm_client.generate_structured.assert_called_once()

    def test_translation_engine_e2e_with_domain_context(
        self, translation_engine, mock_llm_client, domain_plugin, mock_translation_output
    ):
        """Test end-to-end translation with domain context."""
        # Create input with rich domain context
        translation_input = TranslationInputModel(
            original_text="I appreciate your support during this difficult time.",
            author_metadata={"role_name": "person_a", "domain": "test_domain"},
            target_role_metadata={"role_name": "person_b", "domain": "test_domain"},
            situational_context={},
            relationship_context={},
            preserved_points=["appreciation", "support"],
            emotional_markers={"sentiment": "grateful"},
            domain_context={
                "domain": "test_domain",
                "context_type": "difficult_situation",
                "support_type": "emotional",
            },
            translation_config={"tone": "caring"},
        )

        # Mock LLM response
        mock_llm_client.generate_structured.return_value = mock_translation_output

        # Execute translation
        result = translation_engine.translate_with_universal_schemas(
            translation_input, domain_plugin
        )

        # Verify result
        assert isinstance(result, TranslationOutputModel)
        assert result.confidence_score > 0

        # Verify domain context was included in prompt
        call_args = mock_llm_client.generate_structured.call_args
        user_prompt = call_args.kwargs["prompt"]
        system_prompt = call_args.kwargs["system_prompt"]

        # Domain context should be reflected in prompts
        assert "test_domain" in user_prompt.lower() or "test_domain" in system_prompt.lower()

    def test_translation_engine_e2e_prompt_building(
        self, translation_engine, mock_llm_client, domain_plugin, sample_translation_input, mock_translation_output
    ):
        """Test that prompts are built correctly."""
        # Mock LLM response
        mock_llm_client.generate_structured.return_value = mock_translation_output

        # Execute translation
        translation_engine.translate_with_universal_schemas(
            sample_translation_input, domain_plugin
        )

        # Verify prompts
        call_args = mock_llm_client.generate_structured.call_args
        system_prompt = call_args.kwargs["system_prompt"]
        user_prompt = call_args.kwargs["prompt"]

        # System prompt should contain translation guidelines
        assert len(system_prompt) > 100  # Should be substantial
        assert "json" in system_prompt.lower() or "output" in system_prompt.lower()

        # User prompt should contain input details
        assert sample_translation_input.original_text in user_prompt
        assert "PRESERVED POINTS" in user_prompt or "preserved" in user_prompt.lower()
        assert "EMOTIONAL MARKERS" in user_prompt or "emotional" in user_prompt.lower()

    def test_translation_engine_e2e_emotional_preservation(
        self, translation_engine, mock_llm_client, domain_plugin, mock_translation_output
    ):
        """Test that emotional content is preserved in translation."""
        # Create input with strong emotional markers
        translation_input = TranslationInputModel(
            original_text="I'm so happy and grateful for everything!",
            author_metadata={"role_name": "person_a", "domain": "test_domain"},
            target_role_metadata={"role_name": "person_b", "domain": "test_domain"},
            situational_context={},
            relationship_context={},
            preserved_points=["happiness", "gratitude"],
            emotional_markers={
                "sentiment": "joy",
                "intensity": 0.9,
                "needs_softening": False,
                "needs_grounding": False,
            },
            domain_context={},
            translation_config={},
        )

        # Mock LLM response with preserved emotion
        mock_output_with_emotion = mock_translation_output.model_copy(
            update={
                "emotional_translation": {
                    "sentiment": "joy",
                    "intensity": 0.85,
                    "tone": "happy",
                }
            }
        )
        mock_llm_client.generate_structured.return_value = mock_output_with_emotion

        # Execute translation
        result = translation_engine.translate_with_universal_schemas(
            translation_input, domain_plugin
        )

        # Verify emotional content is reflected
        assert result.emotional_translation is not None
        assert result.emotional_translation.get("sentiment") in ["joy", "positive", "happy"]

        # Verify emotional markers were included in prompt
        call_args = mock_llm_client.generate_structured.call_args
        user_prompt = call_args.kwargs["prompt"]
        assert "joy" in user_prompt.lower() or "0.9" in user_prompt

