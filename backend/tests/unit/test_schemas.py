"""Schema validation tests."""

import pytest
from pydantic import ValidationError
from uuid import uuid4

from src.models.schemas import (
    PersonCreate,
    RoleProfileCreate,
    RelationshipCreate,
    InteractionCreate,
    MessageOriginalCreate,
    MessageTranslationCreate,
    TranslationInputModel,
    TranslationOutputModel,
)


class TestPersonSchema:
    """Test Person schema validation."""

    def test_valid_person_create(self):
        """Test creating a valid person."""
        person = PersonCreate(
            name="John Doe",
            email="john@example.com",
        )
        assert person.name == "John Doe"
        assert person.email == "john@example.com"

    def test_person_with_metadata(self):
        """Test person with metadata."""
        person = PersonCreate(
            name="Jane Doe",
            email="jane@example.com",
            person_metadata={"phone": "123-456-7890"},
        )
        assert person.person_metadata["phone"] == "123-456-7890"


class TestRoleProfileSchema:
    """Test RoleProfile schema validation."""

    def test_valid_role_profile_create(self):
        """Test creating a valid role profile."""
        role = RoleProfileCreate(
            person_id=uuid4(),
            domain="timeless_love",
            role_name="parent",
        )
        assert role.domain == "timeless_love"
        assert role.role_name == "parent"

    def test_role_profile_with_metadata(self):
        """Test role profile with metadata."""
        role = RoleProfileCreate(
            person_id=uuid4(),
            domain="timeless_love",
            role_name="parent",
            role_metadata={"age": 40, "communication_style": "caring"},
        )
        assert role.role_metadata["age"] == 40


class TestTranslationSchemas:
    """Test translation schema validation."""

    def test_valid_translation_input_model(self):
        """Test creating a valid TranslationInputModel."""
        input_model = TranslationInputModel(
            original_text="Hello",
            author_metadata={"role": "parent"},
            target_role_metadata={"role": "child"},
            situational_context={},
            relationship_context={},
        )
        assert input_model.original_text == "Hello"
        assert input_model.author_metadata["role"] == "parent"

    def test_translation_input_with_all_fields(self):
        """Test TranslationInputModel with all fields."""
        input_model = TranslationInputModel(
            original_text="Hello",
            author_metadata={"role": "parent"},
            target_role_metadata={"role": "child"},
            situational_context={"recent_messages": []},
            relationship_context={"history": []},
            preserved_points=["greeting"],
            emotional_markers={"sentiment": "positive"},
            media_references=[],
            domain_context={"domain": "timeless_love"},
            translation_config={"tone": "caring"},
        )
        assert len(input_model.preserved_points) == 1
        assert input_model.emotional_markers["sentiment"] == "positive"

    def test_valid_translation_output_model(self):
        """Test creating a valid TranslationOutputModel."""
        output_model = TranslationOutputModel(
            role_appropriate_interpretation="Hi",
            distilled_meaning="Greeting",
            safety_aligned_tone="neutral",
            confidence_score=0.9,
        )
        assert output_model.role_appropriate_interpretation == "Hi"
        assert output_model.confidence_score == 0.9

    def test_translation_output_confidence_bounds(self):
        """Test confidence score bounds validation."""
        # Test lower bound
        with pytest.raises(ValidationError):
            TranslationOutputModel(
                role_appropriate_interpretation="Hi",
                distilled_meaning="Greeting",
                safety_aligned_tone="neutral",
                confidence_score=-0.1,
            )

        # Test upper bound
        with pytest.raises(ValidationError):
            TranslationOutputModel(
                role_appropriate_interpretation="Hi",
                distilled_meaning="Greeting",
                safety_aligned_tone="neutral",
                confidence_score=1.1,
            )

        # Test valid bounds
        output_model = TranslationOutputModel(
            role_appropriate_interpretation="Hi",
            distilled_meaning="Greeting",
            safety_aligned_tone="neutral",
            confidence_score=0.5,
        )
        assert output_model.confidence_score == 0.5

