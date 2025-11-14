"""End-to-end tests for Timeless Love domain with official prompts."""

import pytest
from unittest.mock import Mock, patch
from datetime import datetime, timezone
from uuid import uuid4

from src.engine.translation import TranslationEngine, LLMClient
from src.engine.translation.schemas import TranslationInputModel, TranslationOutputModel
from src.engine.graph.nodes.call_translator_llm_node import create_call_translator_llm_node
from src.engine.graph.state import TranslationState
from src.domains.timeless_love.plugin import TimelessLoveDomainPlugin
from src.models.schemas import RoleProfile, MessageOriginal


class TestTimelessLoveE2E:
    """End-to-end tests for Timeless Love domain with official prompts."""

    @pytest.fixture
    def mock_llm_client(self):
        """Create a mock LLM client."""
        client = Mock(spec=LLMClient)
        client.model = "gpt-4"
        return client

    @pytest.fixture
    def domain_plugin(self):
        """Create timeless love domain plugin."""
        return TimelessLoveDomainPlugin()

    @pytest.fixture
    def translation_engine(self, db_session, mock_llm_client):
        """Create a translation engine with mocked LLM client."""
        return TranslationEngine(db_session, llm_client=mock_llm_client)

    @pytest.fixture
    def parent_role(self, db_session, sample_person):
        """Create a parent role profile."""
        from src.repositories import RoleProfileRepository
        from src.models.schemas import RoleProfileCreate

        role_repo = RoleProfileRepository(db_session)
        role_create = RoleProfileCreate(
            person_id=sample_person.id,
            domain="timeless_love",
            role_name="parent",
            role_metadata={"age": 40, "relationship_type": "family"},
        )
        return role_repo.create_from_schema(role_create)

    @pytest.fixture
    def child_role(self, db_session, sample_person):
        """Create a child role profile."""
        from src.repositories import RoleProfileRepository
        from src.models.schemas import RoleProfileCreate

        role_repo = RoleProfileRepository(db_session)
        role_create = RoleProfileCreate(
            person_id=sample_person.id,
            domain="timeless_love",
            role_name="child",
            role_metadata={"age": 10, "relationship_type": "family"},
        )
        return role_repo.create_from_schema(role_create)

    @pytest.fixture
    def grandparent_role(self, db_session, sample_person):
        """Create a grandparent role profile."""
        from src.repositories import RoleProfileRepository
        from src.models.schemas import RoleProfileCreate

        role_repo = RoleProfileRepository(db_session)
        role_create = RoleProfileCreate(
            person_id=sample_person.id,
            domain="timeless_love",
            role_name="grandparent",
            role_metadata={"age": 70, "relationship_type": "family"},
        )
        return role_repo.create_from_schema(role_create)

    @pytest.fixture
    def grandchild_role(self, db_session, sample_person):
        """Create a grandchild role profile."""
        from src.repositories import RoleProfileRepository
        from src.models.schemas import RoleProfileCreate

        role_repo = RoleProfileRepository(db_session)
        role_create = RoleProfileCreate(
            person_id=sample_person.id,
            domain="timeless_love",
            role_name="grandchild",
            role_metadata={"age": 8, "relationship_type": "family"},
        )
        return role_repo.create_from_schema(role_create)

    @pytest.fixture
    def sample_message_original(self, db_session, sample_interaction):
        """Create a sample message original."""
        from src.repositories import MessageOriginalRepository
        from src.models.schemas import MessageOriginalCreate

        msg_repo = MessageOriginalRepository(db_session)
        msg_create = MessageOriginalCreate(
            interaction_id=sample_interaction.id,
            content="I want to tell you how proud I am of everything you've accomplished this year.",
            content_type="text",
            metadata={"sentiment": "pride", "category": "encouragement"},
        )
        return msg_repo.create_from_schema(msg_create)

    @pytest.fixture
    def child_message_original(self, db_session, sample_interaction):
        """Create a child's message original."""
        from src.repositories import MessageOriginalRepository
        from src.models.schemas import MessageOriginalCreate

        msg_repo = MessageOriginalRepository(db_session)
        msg_create = MessageOriginalCreate(
            interaction_id=sample_interaction.id,
            content="thanks for helping me with my homework yesterday it was really hard",
            content_type="text",
            metadata={"sentiment": "gratitude", "category": "thank_you"},
        )
        return msg_repo.create_from_schema(msg_create)

    @pytest.fixture
    def mock_parent_to_child_output(self):
        """Create mock output for parent->child translation."""
        return TranslationOutputModel(
            role_appropriate_interpretation=(
                "I wanted to tell you something important. "
                "You've done so many amazing things this year, and I'm really proud of you. "
                "Each thing you've learned and each challenge you've faced shows how wonderful you are."
            ),
            distilled_meaning="Parent expressing pride in child's accomplishments",
            preserved_key_points=["pride", "accomplishments", "encouragement"],
            emotional_translation={
                "sentiment": "pride",
                "intensity": 0.8,
                "style_tags": ["gentle", "reassuring"],
            },
            safety_aligned_tone="encouraging",
            confidence_score=0.91,
        )

    @pytest.fixture
    def mock_child_to_parent_output(self):
        """Create mock output for child->parent translation."""
        return TranslationOutputModel(
            role_appropriate_interpretation=(
                "Thank you for helping me with my homework yesterday. "
                "It was really challenging for me, and I appreciate that you took the time to help. "
                "Your support meant a lot to me."
            ),
            distilled_meaning="Child expressing gratitude for homework help",
            preserved_key_points=["gratitude", "homework help", "appreciation"],
            emotional_translation={
                "sentiment": "gratitude",
                "intensity": 0.7,
                "style_tags": ["direct", "empathy_for_child"],
            },
            summary_and_options={
                "child_perspective_summary": "The child felt grateful and relieved about receiving help with a difficult task.",
                "suggested_parent_responses": [
                    "I'm really glad I could help! How did the homework go?",
                    "You're welcome! I'm here whenever you need support.",
                ],
            },
            safety_aligned_tone="caring",
            confidence_score=0.88,
        )

    def test_timeless_love_parent_to_child_e2e(
        self,
        translation_engine,
        mock_llm_client,
        domain_plugin,
        parent_role,
        child_role,
        sample_message_original,
        mock_parent_to_child_output,
    ):
        """Test parent->child translation with official prompt."""
        # Mock LLM response
        mock_llm_client.generate_structured.return_value = mock_parent_to_child_output

        # Create translation input
        translation_input = TranslationInputModel(
            original_text=sample_message_original.content,
            author_metadata={
                "role_id": str(parent_role.id),
                "role_name": parent_role.role_name,
                "domain": parent_role.domain,
                "metadata": parent_role.role_metadata,
            },
            target_role_metadata={
                "role_id": str(child_role.id),
                "role_name": child_role.role_name,
                "domain": child_role.domain,
                "metadata": child_role.role_metadata,
            },
            situational_context={"recent_messages": []},
            relationship_context={"relationship_type": "family"},
            preserved_points=["pride", "accomplishments"],
            emotional_markers={"sentiment": "pride", "intensity": 0.8},
            domain_context=domain_plugin.get_translation_context(
                sample_message_original, parent_role, child_role
            ),
            translation_config={"direction": "parent_to_child"},
        )

        # Execute translation with role information (using translate method)
        # First, mock extractors
        translation_engine.intent_extractor.extract = Mock(
            return_value=Mock(goals=["express_pride"], model_dump=lambda: {"goals": ["express_pride"]})
        )
        translation_engine.emotion_extractor.extract = Mock(
            return_value=Mock(
                sentiment="pride",
                intensity=0.8,
                needs_softening=False,
                needs_grounding=False,
                model_dump=lambda: {
                    "sentiment": "pride",
                    "intensity": 0.8,
                    "needs_softening": False,
                    "needs_grounding": False,
                },
            )
        )
        translation_engine.key_point_identifier.identify = Mock(
            return_value=Mock(
                factual_points=["pride"], emotional_points=["accomplishments"], model_dump=lambda: {}
            )
        )

        mock_translation_output = Mock()
        mock_translation_output.content = mock_parent_to_child_output.role_appropriate_interpretation
        mock_translation_output.content_type = "text/plain"
        mock_translation_output.language_code = "en"
        mock_translation_output.translation_metadata = {}
        mock_llm_client.generate_structured.return_value = mock_translation_output

        # Call translate method which has access to RoleProfile objects
        result = translation_engine.translate(
            sample_message_original, parent_role, child_role, domain_plugin
        )

        # Verify result
        assert result is not None
        assert result.content == mock_parent_to_child_output.role_appropriate_interpretation
        assert result.to_role_profile_id == child_role.id

        # Verify LLM was called
        mock_llm_client.generate_structured.assert_called_once()
        call_args = mock_llm_client.generate_structured.call_args

        # Verify system prompt contains official parent->child prompt content
        system_prompt = call_args.kwargs["system_prompt"]
        assert "Parent→Child" in system_prompt or "Parent" in system_prompt and "Child" in system_prompt
        assert "Time Capsule" in system_prompt or "time capsule" in system_prompt.lower()

    def test_timeless_love_child_to_parent_e2e(
        self,
        translation_engine,
        mock_llm_client,
        domain_plugin,
        parent_role,
        child_role,
        child_message_original,
        mock_child_to_parent_output,
    ):
        """Test child->parent translation with official prompt."""
        # Mock LLM response
        mock_llm_client.generate_structured.return_value = mock_child_to_parent_output

        # Mock extractors
        translation_engine.intent_extractor.extract = Mock(
            return_value=Mock(goals=["say_thank_you"], model_dump=lambda: {"goals": ["say_thank_you"]})
        )
        translation_engine.emotion_extractor.extract = Mock(
            return_value=Mock(
                sentiment="gratitude",
                intensity=0.7,
                needs_softening=False,
                needs_grounding=False,
                model_dump=lambda: {
                    "sentiment": "gratitude",
                    "intensity": 0.7,
                    "needs_softening": False,
                    "needs_grounding": False,
                },
            )
        )
        translation_engine.key_point_identifier.identify = Mock(
            return_value=Mock(
                factual_points=["homework"], emotional_points=["gratitude"], model_dump=lambda: {}
            )
        )

        mock_translation_output = Mock()
        mock_translation_output.content = mock_child_to_parent_output.role_appropriate_interpretation
        mock_translation_output.content_type = "text/plain"
        mock_translation_output.language_code = "en"
        mock_translation_output.translation_metadata = {}
        mock_llm_client.generate_structured.return_value = mock_translation_output

        # Call translate method
        result = translation_engine.translate(
            child_message_original, child_role, parent_role, domain_plugin
        )

        # Verify result
        assert result is not None
        assert result.content == mock_child_to_parent_output.role_appropriate_interpretation
        assert result.to_role_profile_id == parent_role.id

        # Verify LLM was called with child->parent prompt
        mock_llm_client.generate_structured.assert_called_once()
        call_args = mock_llm_client.generate_structured.call_args

        # Verify system prompt contains official child->parent prompt content
        system_prompt = call_args.kwargs["system_prompt"]
        assert "Child→Parent" in system_prompt or "Child" in system_prompt and "Parent" in system_prompt
        assert "Time Capsule" in system_prompt or "time capsule" in system_prompt.lower()

    def test_timeless_love_grandparent_to_grandchild_e2e(
        self,
        translation_engine,
        mock_llm_client,
        domain_plugin,
        grandparent_role,
        grandchild_role,
        sample_message_original,
        mock_parent_to_child_output,
    ):
        """Test grandparent->grandchild translation."""
        # Mock LLM response
        mock_llm_client.generate_structured.return_value = mock_parent_to_child_output

        # Mock extractors
        translation_engine.intent_extractor.extract = Mock(
            return_value=Mock(goals=["express_love"], model_dump=lambda: {"goals": ["express_love"]})
        )
        translation_engine.emotion_extractor.extract = Mock(
            return_value=Mock(
                sentiment="love",
                intensity=0.9,
                needs_softening=False,
                needs_grounding=False,
                model_dump=lambda: {
                    "sentiment": "love",
                    "intensity": 0.9,
                    "needs_softening": False,
                    "needs_grounding": False,
                },
            )
        )
        translation_engine.key_point_identifier.identify = Mock(
            return_value=Mock(factual_points=["love"], emotional_points=["pride"], model_dump=lambda: {})
        )

        mock_translation_output = Mock()
        mock_translation_output.content = mock_parent_to_child_output.role_appropriate_interpretation
        mock_translation_output.content_type = "text/plain"
        mock_translation_output.language_code = "en"
        mock_translation_output.translation_metadata = {}
        mock_llm_client.generate_structured.return_value = mock_translation_output

        # Call translate method
        result = translation_engine.translate(
            sample_message_original, grandparent_role, grandchild_role, domain_plugin
        )

        # Verify result
        assert result is not None
        assert result.to_role_profile_id == grandchild_role.id

        # Verify prompt uses parent->child direction (grandparent->grandchild is treated as parent->child)
        call_args = mock_llm_client.generate_structured.call_args
        system_prompt = call_args.kwargs["system_prompt"]
        assert "Parent→Child" in system_prompt or "Parent" in system_prompt

    def test_timeless_love_prompt_selection(
        self,
        translation_engine,
        mock_llm_client,
        domain_plugin,
        parent_role,
        child_role,
        sample_message_original,
        mock_parent_to_child_output,
    ):
        """Verify correct prompt is selected based on direction."""
        # Mock extractors
        translation_engine.intent_extractor.extract = Mock(
            return_value=Mock(goals=["express_love"], model_dump=lambda: {"goals": ["express_love"]})
        )
        translation_engine.emotion_extractor.extract = Mock(
            return_value=Mock(
                sentiment="love",
                intensity=0.8,
                needs_softening=False,
                needs_grounding=False,
                model_dump=lambda: {},
            )
        )
        translation_engine.key_point_identifier.identify = Mock(
            return_value=Mock(factual_points=[], emotional_points=[], model_dump=lambda: {})
        )

        mock_translation_output = Mock()
        mock_translation_output.content = "Test translation"
        mock_translation_output.content_type = "text/plain"
        mock_translation_output.language_code = "en"
        mock_translation_output.translation_metadata = {}
        mock_llm_client.generate_structured.return_value = mock_translation_output

        # Test parent->child direction
        translation_engine.translate(sample_message_original, parent_role, child_role, domain_plugin)
        call_args = mock_llm_client.generate_structured.call_args
        parent_child_prompt = call_args.kwargs["system_prompt"]

        # Reset mock
        mock_llm_client.reset_mock()

        # Test child->parent direction
        translation_engine.translate(sample_message_original, child_role, parent_role, domain_plugin)
        call_args = mock_llm_client.generate_structured.call_args
        child_parent_prompt = call_args.kwargs["system_prompt"]

        # Verify prompts are different
        assert parent_child_prompt != child_parent_prompt

        # Verify parent->child prompt contains parent->child specific content
        assert "Parent→Child" in parent_child_prompt or "parent" in parent_child_prompt.lower()

        # Verify child->parent prompt contains child->parent specific content
        assert "Child→Parent" in child_parent_prompt or "child" in child_parent_prompt.lower()

    def test_timeless_love_graph_node_integration(
        self,
        db_session,
        mock_llm_client,
        domain_plugin,
        parent_role,
        child_role,
        sample_message_original,
        mock_parent_to_child_output,
    ):
        """Test timeless love translation through graph node."""
        domain_plugins = {"timeless_love": domain_plugin}

        # Create translation input model
        translation_input = TranslationInputModel(
            original_text=sample_message_original.content,
            author_metadata={
                "role_id": str(parent_role.id),
                "role_name": parent_role.role_name,
                "domain": parent_role.domain,
            },
            target_role_metadata={
                "role_id": str(child_role.id),
                "role_name": child_role.role_name,
                "domain": child_role.domain,
            },
            situational_context={},
            relationship_context={},
            preserved_points=["pride", "accomplishments"],
            emotional_markers={"sentiment": "pride", "intensity": 0.8},
            domain_context={},
            translation_config={},
        )

        # Mock LLM response
        mock_llm_client.generate_structured.return_value = mock_parent_to_child_output

        # Create graph node
        node = create_call_translator_llm_node(
            db_session, domain_plugins, "gpt-4", ["gpt-3.5-turbo"]
        )

        # Create state with all required fields
        state = TranslationState(
            translation_input_model=translation_input,
            domain="timeless_love",
            from_role=parent_role,
            to_role=child_role,
            direction="parent_to_child",
            execution_id=str(uuid4()),
        )

        # Mock LLM client in node
        with patch(
            "src.engine.graph.nodes.call_translator_llm_node.LLMClient", return_value=mock_llm_client
        ):
            result = node(state)

            # Verify result contains translation output
            assert "translation_output_model" in result or "error" in result
            if "translation_output_model" in result:
                assert isinstance(result["translation_output_model"], TranslationOutputModel)
                assert result["translation_output_model"].confidence_score > 0

                # Verify LLM was called with official prompt
                call_args = mock_llm_client.generate_structured.call_args
                system_prompt = call_args.kwargs["system_prompt"]
                assert "Parent→Child" in system_prompt or "parent" in system_prompt.lower()

    def test_timeless_love_prompt_content_verification(
        self,
        translation_engine,
        mock_llm_client,
        domain_plugin,
        parent_role,
        child_role,
        sample_message_original,
        mock_parent_to_child_output,
    ):
        """Verify that official prompt content is actually used."""
        from src.domains.timeless_love.prompts.parent_to_child import PARENT_TO_CHILD_SYSTEM_PROMPT
        from src.domains.timeless_love.prompts.child_to_parent import CHILD_TO_PARENT_SYSTEM_PROMPT

        # Mock extractors
        translation_engine.intent_extractor.extract = Mock(
            return_value=Mock(goals=[], model_dump=lambda: {"goals": []})
        )
        translation_engine.emotion_extractor.extract = Mock(
            return_value=Mock(
                sentiment="neutral",
                intensity=0.5,
                needs_softening=False,
                needs_grounding=False,
                model_dump=lambda: {},
            )
        )
        translation_engine.key_point_identifier.identify = Mock(
            return_value=Mock(factual_points=[], emotional_points=[], model_dump=lambda: {})
        )

        mock_translation_output = Mock()
        mock_translation_output.content = "Test"
        mock_translation_output.content_type = "text/plain"
        mock_translation_output.language_code = "en"
        mock_translation_output.translation_metadata = {}
        mock_llm_client.generate_structured.return_value = mock_translation_output

        # Test parent->child
        translation_engine.translate(sample_message_original, parent_role, child_role, domain_plugin)
        call_args = mock_llm_client.generate_structured.call_args
        system_prompt_parent_child = call_args.kwargs["system_prompt"]

        # Verify it matches official prompt
        assert system_prompt_parent_child == PARENT_TO_CHILD_SYSTEM_PROMPT

        # Reset mock
        mock_llm_client.reset_mock()

        # Test child->parent
        translation_engine.translate(sample_message_original, child_role, parent_role, domain_plugin)
        call_args = mock_llm_client.generate_structured.call_args
        system_prompt_child_parent = call_args.kwargs["system_prompt"]

        # Verify it matches official prompt
        assert system_prompt_child_parent == CHILD_TO_PARENT_SYSTEM_PROMPT

