"""Tests for TranslationPromptBuilder."""

from datetime import datetime, timezone
from uuid import uuid4

import pytest

from src.engine.translation.prompt_builder import TranslationPromptBuilder
from src.engine.translation.schemas import TranslationInputModel
from src.domains.timeless_love.plugin import TimelessLoveDomainPlugin
from src.models.schemas import RoleProfile


class TestTranslationPromptBuilder:
    """Test TranslationPromptBuilder."""

    def test_build_system_prompt_without_domain(self):
        """Test building system prompt without domain plugin."""
        builder = TranslationPromptBuilder()

        system_prompt = builder.build_system_prompt()

        assert isinstance(system_prompt, str)
        assert "translation engine" in system_prompt.lower()
        assert "meaning preservation" in system_prompt.lower()
        assert "tone calibration" in system_prompt.lower()
        assert "emotional accuracy" in system_prompt.lower()
        assert "prohibited transformations" in system_prompt.lower()
        assert "json-only output" in system_prompt.lower()

    def test_build_system_prompt_with_domain(self):
        """Test building system prompt with domain plugin."""
        domain_plugin = TimelessLoveDomainPlugin()
        builder = TranslationPromptBuilder(domain_plugin=domain_plugin)

        system_prompt = builder.build_system_prompt()

        assert isinstance(system_prompt, str)
        assert "timeless_love" in system_prompt or "domain" in system_prompt.lower()
        assert "meaning preservation" in system_prompt.lower()

    def test_build_user_prompt(self):
        """Test building user prompt from translation input."""
        builder = TranslationPromptBuilder()

        translation_input = TranslationInputModel(
            original_text="Hello, I love you!",
            author_metadata={"role_name": "parent", "domain": "timeless_love"},
            target_role_metadata={"role_name": "child", "domain": "timeless_love"},
            situational_context={"recent_messages": ["Hi"]},
            relationship_context={"duration": "long"},
            preserved_points=["love", "greeting"],
            emotional_markers={"sentiment": "positive", "intensity": 8},
            domain_context={"domain": "timeless_love"},
            translation_config={"tone": "caring"},
        )

        user_prompt = builder.build_user_prompt(translation_input)

        assert isinstance(user_prompt, str)
        assert "Hello, I love you!" in user_prompt
        assert "parent" in user_prompt
        assert "child" in user_prompt
        assert "love" in user_prompt
        assert "greeting" in user_prompt

    def test_build_user_prompt_with_all_fields(self):
        """Test building user prompt with all fields populated."""
        builder = TranslationPromptBuilder()

        translation_input = TranslationInputModel(
            original_text="Test message",
            author_metadata={"role_name": "parent", "age": 40},
            target_role_metadata={"role_name": "child", "age": 10},
            situational_context={"conversation": "ongoing"},
            relationship_context={"type": "parent-child"},
            preserved_points=["point1", "point2"],
            emotional_markers={"sentiment": "positive"},
            media_references=[{"type": "image", "url": "test.jpg"}],
            domain_context={"domain": "timeless_love"},
            translation_config={"formality": "medium"},
        )

        user_prompt = builder.build_user_prompt(translation_input)

        assert "Test message" in user_prompt
        assert "point1" in user_prompt
        assert "point2" in user_prompt
        assert "1 media item" in user_prompt.lower()

    def test_format_emotional_markers(self):
        """Test formatting emotional markers."""
        builder = TranslationPromptBuilder()

        markers = {"sentiment": "positive", "intensity": 8}
        formatted = builder._format_emotional_markers(markers)

        assert "sentiment" in formatted
        assert "positive" in formatted
        assert "intensity" in formatted
        assert "8" in formatted

    def test_format_emotional_markers_empty(self):
        """Test formatting empty emotional markers."""
        builder = TranslationPromptBuilder()

        formatted = builder._format_emotional_markers({})

        assert "None specified" in formatted

    def test_format_dict(self):
        """Test formatting dictionary."""
        builder = TranslationPromptBuilder()

        data = {"key1": "value1", "key2": "value2"}
        formatted = builder._format_dict(data)

        assert "key1" in formatted
        assert "value1" in formatted
        assert "key2" in formatted
        assert "value2" in formatted

    def test_format_dict_nested(self):
        """Test formatting nested dictionary."""
        builder = TranslationPromptBuilder()

        data = {"outer": {"inner": "value"}}
        formatted = builder._format_dict(data)

        assert "outer" in formatted
        assert "inner" in formatted
        assert "value" in formatted

    def test_format_dict_empty(self):
        """Test formatting empty dictionary."""
        builder = TranslationPromptBuilder()

        formatted = builder._format_dict({})

        assert "None specified" in formatted

    def test_build_system_prompt_with_domain_and_roles(self):
        """Test building system prompt with domain plugin and role information."""
        domain_plugin = TimelessLoveDomainPlugin()
        builder = TranslationPromptBuilder(domain_plugin=domain_plugin)

        # Create role profiles for parent->child direction
        now = datetime.now(timezone.utc)
        parent_role = RoleProfile(
            id=uuid4(),
            person_id=uuid4(),
            domain="timeless_love",
            role_name="parent",
            role_metadata={"age": 40},
            created_at=now,
            updated_at=now,
        )
        child_role = RoleProfile(
            id=uuid4(),
            person_id=uuid4(),
            domain="timeless_love",
            role_name="child",
            role_metadata={"age": 10},
            created_at=now,
            updated_at=now,
        )

        system_prompt = builder.build_system_prompt(
            from_role=parent_role,
            to_role=child_role,
        )

        assert isinstance(system_prompt, str)
        # Should use domain-specific prompt
        assert "Parent→Child" in system_prompt or "parent" in system_prompt.lower()

    def test_build_system_prompt_with_child_to_parent_direction(self):
        """Test building system prompt for child->parent direction."""
        domain_plugin = TimelessLoveDomainPlugin()
        builder = TranslationPromptBuilder(domain_plugin=domain_plugin)

        # Create role profiles for child->parent direction
        now = datetime.now(timezone.utc)
        child_role = RoleProfile(
            id=uuid4(),
            person_id=uuid4(),
            domain="timeless_love",
            role_name="child",
            role_metadata={"age": 10},
            created_at=now,
            updated_at=now,
        )
        parent_role = RoleProfile(
            id=uuid4(),
            person_id=uuid4(),
            domain="timeless_love",
            role_name="parent",
            role_metadata={"age": 40},
            created_at=now,
            updated_at=now,
        )

        system_prompt = builder.build_system_prompt(
            from_role=child_role,
            to_role=parent_role,
        )

        assert isinstance(system_prompt, str)
        # Should use domain-specific prompt for child->parent
        assert "Child→Parent" in system_prompt or "child" in system_prompt.lower()

    def test_build_system_prompt_fallback_when_no_roles(self):
        """Test that generic prompt is used when roles are not provided."""
        domain_plugin = TimelessLoveDomainPlugin()
        builder = TranslationPromptBuilder(domain_plugin=domain_plugin)

        system_prompt = builder.build_system_prompt(
            from_role=None,
            to_role=None,
        )

        assert isinstance(system_prompt, str)
        # Should fall back to generic prompt
        assert "bidirectional relational translation engine" in system_prompt.lower()

