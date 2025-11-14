"""Tests for TranslationEngine with mocked LLM calls."""

import pytest
from unittest.mock import Mock, MagicMock, patch
from uuid import uuid4
from datetime import datetime, timezone

from src.engine.translation import TranslationEngine, LLMClient
from src.engine.translation.schemas import TranslationInputModel, TranslationOutputModel
from src.models.schemas import MessageOriginal, MessageTranslation, RoleProfile
from src.domains.timeless_love.plugin import TimelessLoveDomainPlugin


class TestTranslationEngine:
    """Test TranslationEngine with mocked LLM calls."""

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
    def sample_message_original(self):
        """Create a sample original message."""
        now = datetime.now(timezone.utc)
        return MessageOriginal(
            id=uuid4(),
            interaction_id=uuid4(),
            content="Hello, I love you very much!",
            content_type="text",
            metadata={"sentiment": "positive"},
            created_at=now,
            updated_at=now,
        )

    @pytest.fixture
    def sample_role_profiles(self):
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

    def test_translate_with_universal_schemas(
        self, translation_engine, mock_llm_client, sample_role_profiles
    ):
        """Test translate_with_universal_schemas with mocked LLM."""
        from_role, to_role = sample_role_profiles

        # Create translation input
        translation_input = TranslationInputModel(
            original_text="Hello, I love you very much!",
            author_metadata={"role_name": "parent", "domain": "timeless_love"},
            target_role_metadata={"role_name": "child", "domain": "timeless_love"},
            situational_context={"recent_messages": []},
            relationship_context={"history": []},
            preserved_points=["love", "greeting"],
            emotional_markers={"sentiment": "positive", "intensity": 8},
            domain_context={"domain": "timeless_love"},
            translation_config={"tone": "caring"},
        )

        # Mock LLM response
        mock_output = TranslationOutputModel(
            role_appropriate_interpretation="Hi! I care about you a lot!",
            distilled_meaning="Greeting expressing love",
            preserved_key_points=["love", "greeting"],
            emotional_translation={"sentiment": "positive", "intensity": 7},
            safety_aligned_tone="caring",
            confidence_score=0.9,
        )
        mock_llm_client.generate_structured.return_value = mock_output

        # Create domain plugin
        domain_plugin = TimelessLoveDomainPlugin()

        # Call translate_with_universal_schemas
        result = translation_engine.translate_with_universal_schemas(
            translation_input, domain_plugin
        )

        # Verify result
        assert isinstance(result, TranslationOutputModel)
        assert result.role_appropriate_interpretation == "Hi! I care about you a lot!"
        assert result.confidence_score == 0.9
        assert "love" in result.preserved_key_points

        # Verify LLM was called
        mock_llm_client.generate_structured.assert_called_once()
        call_args = mock_llm_client.generate_structured.call_args
        assert call_args.kwargs["response_schema"] == TranslationOutputModel

    def test_convert_output_to_message_translation(
        self, translation_engine, db_session, sample_interaction, sample_role_profiles, sample_person
    ):
        """Test convert_output_to_message_translation."""
        from src.repositories import MessageOriginalRepository, RoleProfileRepository
        from src.models.schemas import MessageOriginalCreate, RoleProfileCreate
        
        # Create message_original in DB first (using sample_interaction)
        msg_repo = MessageOriginalRepository(db_session)
        msg_create = MessageOriginalCreate(
            interaction_id=sample_interaction.id,
            content="Hello, I love you very much!",
            content_type="text",
            metadata={"sentiment": "positive"},
        )
        persisted_msg = msg_repo.create_from_schema(msg_create)
        
        # Create to_role in DB first (using sample_person for foreign key)
        _, to_role = sample_role_profiles
        role_repo = RoleProfileRepository(db_session)
        role_create = RoleProfileCreate(
            person_id=sample_person.id,  # Use existing person from fixture
            domain=to_role.domain,
            role_name=to_role.role_name,
            role_metadata=to_role.role_metadata,
        )
        persisted_role = role_repo.create_from_schema(role_create)

        # Create translation output
        translation_output = TranslationOutputModel(
            role_appropriate_interpretation="Hi! I care about you!",
            distilled_meaning="Greeting expressing care",
            preserved_key_points=["greeting", "care"],
            emotional_translation={"sentiment": "positive"},
            safety_aligned_tone="caring",
            confidence_score=0.85,
        )

        # Convert to MessageTranslation
        translation = translation_engine.convert_output_to_message_translation(
            translation_output, persisted_msg, persisted_role
        )

        # Verify translation
        assert isinstance(translation, MessageTranslation)
        assert translation.content == "Hi! I care about you!"
        assert translation.to_role_profile_id == persisted_role.id
        assert translation.message_original_id == persisted_msg.id
        assert translation.translation_metadata["confidence_score"] == 0.85
        assert translation.translation_metadata["distilled_meaning"] == "Greeting expressing care"

    def test_preserve_meaning(self, translation_engine, mock_llm_client):
        """Test preserve_meaning with mocked LLM."""
        # Mock LLM response
        mock_llm_client.generate_text.return_value = "0.9"

        score = translation_engine.preserve_meaning(
            original_content="I love you",
            translated_content="I care about you",
        )

        assert 0.0 <= score <= 1.0
        assert score == 0.9
        mock_llm_client.generate_text.assert_called_once()

    def test_preserve_meaning_fallback(self, translation_engine, mock_llm_client):
        """Test preserve_meaning fallback on error."""
        # Mock LLM to raise exception
        mock_llm_client.generate_text.side_effect = Exception("LLM error")

        score = translation_engine.preserve_meaning(
            original_content="I love you",
            translated_content="I care about you",
        )

        # Should return default 0.5
        assert score == 0.5

    def test_preserve_emotion(self, translation_engine, mock_llm_client):
        """Test preserve_emotion with mocked LLM."""
        # Mock LLM response
        mock_llm_client.generate_text.return_value = "0.8"

        score = translation_engine.preserve_emotion(
            original_content="I'm so happy!",
            translated_content="I'm really glad!",
        )

        assert 0.0 <= score <= 1.0
        assert score == 0.8
        mock_llm_client.generate_text.assert_called_once()

    def test_translate_with_extractors(
        self, translation_engine, mock_llm_client, db_session, sample_interaction, sample_role_profiles, sample_person
    ):
        """Test translate method with mocked extractors."""
        from src.engine.translation.intent_extractor import ExtractedIntent
        from src.engine.translation.emotion_extractor import ExtractedEmotion
        from src.engine.translation.key_point_identifier import KeyPoints
        from src.repositories import MessageOriginalRepository, RoleProfileRepository
        from src.models.schemas import MessageOriginalCreate, RoleProfileCreate
        
        from_role, to_role = sample_role_profiles
        domain_plugin = TimelessLoveDomainPlugin()

        # Create message_original in DB first (using sample_interaction)
        msg_repo = MessageOriginalRepository(db_session)
        msg_create = MessageOriginalCreate(
            interaction_id=sample_interaction.id,
            content="Hello, I love you very much!",
            content_type="text",
            metadata={"sentiment": "positive"},
        )
        persisted_msg = msg_repo.create_from_schema(msg_create)
        
        # Create roles in DB first (using sample_person for foreign key)
        role_repo = RoleProfileRepository(db_session)
        from_role_create = RoleProfileCreate(
            person_id=sample_person.id,  # Use existing person from fixture
            domain=from_role.domain,
            role_name=from_role.role_name,
            role_metadata=from_role.role_metadata,
        )
        persisted_from_role = role_repo.create_from_schema(from_role_create)
        
        to_role_create = RoleProfileCreate(
            person_id=sample_person.id,  # Use existing person from fixture
            domain=to_role.domain,
            role_name=to_role.role_name,
            role_metadata=to_role.role_metadata,
        )
        persisted_to_role = role_repo.create_from_schema(to_role_create)

        # Mock extractors with proper return types
        translation_engine.intent_extractor.extract = Mock(
            return_value=ExtractedIntent(goals=["express_love", "greet"])
        )
        translation_engine.emotion_extractor.extract = Mock(
            return_value=ExtractedEmotion(
                sentiment="positive", intensity=0.8, needs_softening=False, needs_grounding=False
            )
        )
        translation_engine.key_point_identifier.identify = Mock(
            return_value=KeyPoints(factual_points=["greeting"], emotional_points=["love"])
        )

        # Mock LLM response
        mock_output = Mock()
        mock_output.content = "Hi! I care about you a lot!"
        mock_output.content_type = "text/plain"
        mock_output.language_code = "en"
        mock_output.translation_metadata = {}

        mock_llm_client.generate_structured.return_value = mock_output

        # Call translate
        result = translation_engine.translate(
            persisted_msg, persisted_from_role, persisted_to_role, domain_plugin
        )

        # Verify result
        assert isinstance(result, MessageTranslation)
        assert result.content == "Hi! I care about you a lot!"
        assert result.to_role_profile_id == persisted_to_role.id

        # Verify extractors were called
        translation_engine.intent_extractor.extract.assert_called_once()
        translation_engine.emotion_extractor.extract.assert_called_once()
        translation_engine.key_point_identifier.identify.assert_called_once()

        # Verify LLM was called
        mock_llm_client.generate_structured.assert_called_once()

