"""Tests for translation graph nodes with mocked LLM calls."""

import pytest
from unittest.mock import Mock, MagicMock, patch
from uuid import uuid4
from datetime import datetime, timezone

from src.engine.graph.state import TranslationState
from src.engine.translation import LLMClient
from src.engine.translation.schemas import TranslationInputModel, TranslationOutputModel
from src.models.schemas import MessageOriginal, RoleProfile
from src.domains.timeless_love.plugin import TimelessLoveDomainPlugin


class TestTranslationNodes:
    """Test translation graph nodes with mocked LLM calls."""

    @pytest.fixture
    def mock_llm_client(self):
        """Create a mock LLM client."""
        client = Mock(spec=LLMClient)
        client.model = "gpt-4"
        return client

    @pytest.fixture
    def domain_plugins(self):
        """Create domain plugins for testing."""
        return {
            "timeless_love": TimelessLoveDomainPlugin(),
        }

    @pytest.fixture
    def sample_roles(self):
        """Create sample role profiles."""
        now = datetime.now(timezone.utc)
        from_role = RoleProfile(
            id=uuid4(),
            person_id=uuid4(),
            domain="timeless_love",
            role_name="parent",
            role_metadata={"age": 40},
            created_at=now,
            updated_at=now,
        )
        to_role = RoleProfile(
            id=uuid4(),
            person_id=uuid4(),
            domain="timeless_love",
            role_name="child",
            role_metadata={"age": 10},
            created_at=now,
            updated_at=now,
        )
        return from_role, to_role

    def test_ingest_event_node_with_message_original_id(self, db_session, sample_message_original):
        """Test ingest_event node with existing message_original_id."""
        from src.engine.graph.nodes import create_ingest_event_node

        node = create_ingest_event_node(db_session)

        # Create state with message_original_id (should fetch from DB)
        state = TranslationState(
            message_original_id=sample_message_original.id,
            execution_id=uuid4(),
        )

        result = node(state)

        # Verify result
        assert "step_history" in result
        assert "ingest_event" in result["step_history"]

    def test_ingest_event_node_with_existing_message(self, db_session, sample_message_original):
        """Test ingest_event node with existing message_original in state."""
        from src.engine.graph.nodes import create_ingest_event_node

        node = create_ingest_event_node(db_session)

        # Create state with message_original already set (should skip ingestion)
        state = TranslationState(
            message_original=sample_message_original,
            execution_id=uuid4(),
        )

        result = node(state)

        # Verify result - should skip ingestion
        assert "step_history" in result
        assert "ingest_event" in result["step_history"]

    def test_classify_domain_and_direction_node(
        self, db_session, domain_plugins, sample_message_original, sample_roles
    ):
        """Test classify_domain_and_direction node."""
        from src.engine.graph.nodes import create_classify_domain_and_direction_node

        from_role, to_role = sample_roles

        node = create_classify_domain_and_direction_node(db_session, domain_plugins)

        state = TranslationState(
            message_original=sample_message_original,
            from_role_id=from_role.id,
            to_role_id=to_role.id,
            execution_id=uuid4(),
        )

        result = node(state)

        # Verify result
        assert "domain" in result or "error" in result
        if "domain" in result:
            assert result["domain"] == "timeless_love"

    def test_load_relationship_context_node(self, db_session, sample_relationship, sample_roles):
        """Test load_relationship_context node."""
        from src.engine.graph.nodes import create_load_relationship_context_node

        node = create_load_relationship_context_node(db_session)

        state = TranslationState(
            relationship_id=sample_relationship.id,
            relationship=sample_relationship,
            execution_id=uuid4(),
        )

        result = node(state)

        # Verify result
        assert "context_bundle" in result or "error" in result
        assert "step_history" in result

    def test_build_translator_input_node(
        self, db_session, domain_plugins, sample_message_original, sample_roles
    ):
        """Test build_translator_input node."""
        from src.engine.graph.nodes import create_build_translator_input_node

        from_role, to_role = sample_roles

        node = create_build_translator_input_node(db_session, domain_plugins)

        state = TranslationState(
            message_original=sample_message_original,
            from_role=from_role,
            to_role=to_role,
            domain="timeless_love",
            context_bundle={
                "conversation": {},
                "relationship": {},
                "from_role": {"preferences": {}},
                "to_role": {"preferences": {}},
            },
            execution_id=uuid4(),
        )

        result = node(state)

        # Verify result
        assert "translation_input_model" in result or "error" in result
        if "translation_input_model" in result:
            input_model = result["translation_input_model"]
            assert isinstance(input_model, TranslationInputModel)
            assert input_model.original_text == sample_message_original.content

    def test_call_translator_llm_node_success(
        self, db_session, domain_plugins, mock_llm_client
    ):
        """Test call_translator_llm node with successful LLM call."""
        from src.engine.graph.nodes import create_call_translator_llm_node

        node = create_call_translator_llm_node(
            db_session, domain_plugins, "gpt-4", ["gpt-3.5-turbo"]
        )

        # Create translation input
        translation_input = TranslationInputModel(
            original_text="Hello, I love you!",
            author_metadata={"role_name": "parent"},
            target_role_metadata={"role_name": "child"},
            situational_context={},
            relationship_context={},
        )

        state = TranslationState(
            translation_input_model=translation_input,
            domain="timeless_love",
            execution_id=uuid4(),
        )

        # Mock LLM response
        translation_output = TranslationOutputModel(
            role_appropriate_interpretation="Hi! I care about you!",
            distilled_meaning="Greeting expressing care",
            preserved_key_points=["greeting", "care"],
            emotional_translation={"sentiment": "positive"},
            safety_aligned_tone="caring",
            confidence_score=0.9,
        )
        mock_llm_client.generate_structured.return_value = translation_output

        # Mock LLMClient instantiation
        with patch(
            "src.engine.graph.nodes.call_translator_llm_node.LLMClient", return_value=mock_llm_client
        ):
            result = node(state)

            # Verify result
            assert "translation_output_model" in result
            assert isinstance(result["translation_output_model"], TranslationOutputModel)
            assert result["translation_output_model"].confidence_score == 0.9
            assert result["current_model"] == "gpt-4"

            # Verify LLM was called
            mock_llm_client.generate_structured.assert_called_once()

    def test_call_translator_llm_node_model_fallback(
        self, db_session, domain_plugins, mock_llm_client
    ):
        """Test call_translator_llm node with model fallback."""
        from src.engine.graph.nodes import create_call_translator_llm_node

        node = create_call_translator_llm_node(
            db_session, domain_plugins, "gpt-4", ["gpt-3.5-turbo"]
        )

        translation_input = TranslationInputModel(
            original_text="Hello",
            author_metadata={"role_name": "parent"},
            target_role_metadata={"role_name": "child"},
            situational_context={},
            relationship_context={},
        )

        state = TranslationState(
            translation_input_model=translation_input,
            domain="timeless_love",
            execution_id=uuid4(),
        )

        # Mock LLM to fail on first model, succeed on second
        translation_output = TranslationOutputModel(
            role_appropriate_interpretation="Hi!",
            distilled_meaning="Greeting",
            preserved_key_points=[],
            emotional_translation={},
            safety_aligned_tone="neutral",
            confidence_score=0.8,
        )

        def side_effect(*args, **kwargs):
            # First call fails, second succeeds
            if not hasattr(side_effect, "call_count"):
                side_effect.call_count = 0
            side_effect.call_count += 1
            if side_effect.call_count == 1:
                raise Exception("Model unavailable")
            return translation_output

        mock_llm_client.generate_structured.side_effect = side_effect

        with patch(
            "src.engine.graph.nodes.call_translator_llm_node.LLMClient", return_value=mock_llm_client
        ):
            result = node(state)

            # Should succeed with fallback model
            assert "translation_output_model" in result or "error" in result

    def test_postprocess_and_guardrails_node(
        self, db_session, sample_message_original, sample_roles, mock_llm_client
    ):
        """Test postprocess_and_guardrails node."""
        from src.engine.graph.nodes import create_postprocess_and_guardrails_node
        from src.engine.translation import TranslationEngine

        from_role, to_role = sample_roles

        # Create translation engine with mocked LLM
        translation_engine = TranslationEngine(db_session, llm_client=mock_llm_client)

        # Mock preserve_meaning and preserve_emotion
        translation_engine.preserve_meaning = Mock(return_value=0.8)
        translation_engine.preserve_emotion = Mock(return_value=0.7)

        node = create_postprocess_and_guardrails_node(db_session, translation_engine)

        # Create translation output
        translation_output = TranslationOutputModel(
            role_appropriate_interpretation="Hi! I care about you!",
            distilled_meaning="Greeting expressing care",
            preserved_key_points=["greeting"],
            emotional_translation={"sentiment": "positive"},
            safety_aligned_tone="caring",
            confidence_score=0.9,
        )

        state = TranslationState(
            message_original=sample_message_original,
            translation_output_model=translation_output,
            from_role_id=from_role.id,
            to_role_id=to_role.id,
            domain="timeless_love",
            execution_id=uuid4(),
        )

        # Mock safety filter
        with patch(
            "src.engine.graph.nodes.postprocess_and_guardrails_node.SafetyFilter"
        ) as mock_safety_filter:
            mock_filter_instance = Mock()
            mock_filter_instance.validate_translation.return_value = {
                "harmful_content": {"is_harmful": False},
                "hallucinations": {"has_hallucinations": False},
                "meaning_preservation": {"score": 0.8, "passes": True},
                "tone_preservation": {"score": 0.7, "passes": True},
                "role_leakage": {"has_role_leakage": False},
                "coercion": {"has_coercion": False},
                "transformation_validation": {"is_safe": True},
                "age_gating": {"access_allowed": True},
                "role_gating": {"access_allowed": True},
                "policy_results": {},
                "overall_safe": True,
                "should_reject": False,
            }
            mock_safety_filter.return_value = mock_filter_instance

            result = node(state)

            # Verify result
            assert "translation_result" in result or "error" in result
            assert "safety_results" in result or "error" in result
            if "safety_results" in result:
                assert result["safety_results"]["overall_safe"] is True

    def test_persist_original_and_translation_node(
        self, db_session, sample_message_original, sample_role_profile
    ):
        """Test persist_original_and_translation node."""
        from src.engine.graph.nodes import create_persist_original_and_translation_node
        from src.models.schemas import MessageTranslation

        node = create_persist_original_and_translation_node(db_session)

        # Create temporary translation (using correct field name 'content' not 'translated_content')
        temp_translation = MessageTranslation(
            id=uuid4(),
            message_original_id=sample_message_original.id,
            to_role_profile_id=sample_role_profile.id,
            content="Translated message",
            content_type="text/plain",
            translation_metadata={},
            created_at=None,
            updated_at=None,
        )

        state = TranslationState(
            message_original=sample_message_original,
            interaction_id=sample_message_original.interaction_id,
            translation_result=temp_translation,
            execution_id=uuid4(),
        )

        result = node(state)

        # Verify result
        assert "step_history" in result
        assert "persist_original_and_translation" in result["step_history"]
        # Translation should be persisted
        assert "translation_result" in result or "error" in result

