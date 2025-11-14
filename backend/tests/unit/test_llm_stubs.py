"""LLM stub tests for controlled testing."""

import pytest
from unittest.mock import Mock, MagicMock

from src.engine.translation import LLMClient, TranslationEngine
from src.engine.translation.schemas import TranslationInputModel, TranslationOutputModel
from src.engine.translation.prompt_builder import TranslationPromptBuilder


class TestLLMStubs:
    """Test LLM stubs for controlled testing."""

    @pytest.fixture
    def mock_llm_client(self):
        """Create a mock LLM client."""
        client = Mock(spec=LLMClient)
        return client

    def test_llm_client_generate_text(self, mock_llm_client):
        """Test LLM client text generation."""
        mock_llm_client.generate_text.return_value = "Generated text response"

        result = mock_llm_client.generate_text(
            prompt="Test prompt",
            system_prompt="Test system prompt",
        )

        assert result == "Generated text response"
        mock_llm_client.generate_text.assert_called_once()

    def test_llm_client_generate_structured(self, mock_llm_client):
        """Test LLM client structured output generation."""
        output_model = TranslationOutputModel(
            role_appropriate_interpretation="Hi",
            distilled_meaning="Greeting",
            safety_aligned_tone="neutral",
            confidence_score=0.9,
        )
        mock_llm_client.generate_structured.return_value = output_model

        result = mock_llm_client.generate_structured(
            prompt="Test prompt",
            system_prompt="Test system prompt",
            response_schema=TranslationOutputModel,
        )

        assert isinstance(result, TranslationOutputModel)
        assert result.role_appropriate_interpretation == "Hi"
        mock_llm_client.generate_structured.assert_called_once()

    def test_translation_engine_with_stub(self, db_session, mock_llm_client):
        """Test translation engine with LLM stub."""
        engine = TranslationEngine(db_session)
        engine.llm_client = mock_llm_client

        output_model = TranslationOutputModel(
            role_appropriate_interpretation="Translated text",
            distilled_meaning="Meaning",
            safety_aligned_tone="neutral",
            confidence_score=0.9,
        )
        mock_llm_client.generate_structured.return_value = output_model

        input_model = TranslationInputModel(
            original_text="Hello",
            author_metadata={"role": "parent"},
            target_role_metadata={"role": "child"},
            situational_context={},
            relationship_context={},
        )

        result = engine.translate_with_universal_schemas(input_model)

        assert isinstance(result, TranslationOutputModel)
        assert result.role_appropriate_interpretation == "Translated text"

    def test_prompt_builder(self):
        """Test prompt builder with stub inputs."""
        builder = TranslationPromptBuilder()

        system_prompt = builder.build_system_prompt()
        assert isinstance(system_prompt, str)
        assert "translation" in system_prompt.lower() or "meaning" in system_prompt.lower()

        input_model = TranslationInputModel(
            original_text="Hello",
            author_metadata={"role": "parent"},
            target_role_metadata={"role": "child"},
            situational_context={},
            relationship_context={},
        )

        user_prompt = builder.build_user_prompt(input_model)
        assert isinstance(user_prompt, str)
        assert "Hello" in user_prompt

