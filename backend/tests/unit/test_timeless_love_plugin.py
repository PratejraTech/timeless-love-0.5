"""Tests for TimelessLoveDomainPlugin prompt provider."""

from datetime import datetime, timezone
from uuid import uuid4

import pytest

from src.domains.timeless_love.plugin import TimelessLoveDomainPlugin
from src.models.schemas import RoleProfile


class TestTimelessLoveDomainPlugin:
    """Test TimelessLoveDomainPlugin prompt provider functionality."""

    @pytest.fixture
    def plugin(self):
        """Create TimelessLoveDomainPlugin instance."""
        return TimelessLoveDomainPlugin()

    @pytest.fixture
    def sample_roles(self):
        """Create sample role profiles."""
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
        grandparent_role = RoleProfile(
            id=uuid4(),
            person_id=uuid4(),
            domain="timeless_love",
            role_name="grandparent",
            role_metadata={"age": 70},
            created_at=now,
            updated_at=now,
        )
        grandchild_role = RoleProfile(
            id=uuid4(),
            person_id=uuid4(),
            domain="timeless_love",
            role_name="grandchild",
            role_metadata={"age": 8},
            created_at=now,
            updated_at=now,
        )
        return parent_role, child_role, grandparent_role, grandchild_role

    def test_detect_direction_parent_to_child(self, plugin, sample_roles):
        """Test direction detection for parent->child."""
        parent_role, child_role, _, _ = sample_roles
        direction = plugin._detect_direction(parent_role, child_role)
        assert direction == "parent_to_child"

    def test_detect_direction_child_to_parent(self, plugin, sample_roles):
        """Test direction detection for child->parent."""
        parent_role, child_role, _, _ = sample_roles
        direction = plugin._detect_direction(child_role, parent_role)
        assert direction == "child_to_parent"

    def test_detect_direction_grandparent_to_grandchild(self, plugin, sample_roles):
        """Test direction detection for grandparent->grandchild."""
        _, _, grandparent_role, grandchild_role = sample_roles
        direction = plugin._detect_direction(grandparent_role, grandchild_role)
        assert direction == "parent_to_child"

    def test_detect_direction_grandchild_to_grandparent(self, plugin, sample_roles):
        """Test direction detection for grandchild->grandparent."""
        _, _, grandparent_role, grandchild_role = sample_roles
        direction = plugin._detect_direction(grandchild_role, grandparent_role)
        assert direction == "child_to_parent"

    def test_get_system_prompt_parent_to_child(self, plugin, sample_roles):
        """Test getting system prompt for parent->child direction."""
        parent_role, child_role, _, _ = sample_roles
        prompt = plugin.get_system_prompt(parent_role, child_role)
        
        assert prompt is not None
        assert isinstance(prompt, str)
        assert "Parent→Child" in prompt or "parent" in prompt.lower()

    def test_get_system_prompt_child_to_parent(self, plugin, sample_roles):
        """Test getting system prompt for child->parent direction."""
        parent_role, child_role, _, _ = sample_roles
        prompt = plugin.get_system_prompt(child_role, parent_role)
        
        assert prompt is not None
        assert isinstance(prompt, str)
        assert "Child→Parent" in prompt or "child" in prompt.lower()

    def test_get_system_prompt_with_explicit_direction(self, plugin, sample_roles):
        """Test getting system prompt with explicit direction parameter."""
        parent_role, child_role, _, _ = sample_roles
        prompt = plugin.get_system_prompt(
            parent_role, child_role, direction="parent_to_child"
        )
        
        assert prompt is not None
        assert isinstance(prompt, str)
        assert "Parent→Child" in prompt or "parent" in prompt.lower()

    def test_get_system_prompt_uses_direction_parameter(self, plugin, sample_roles):
        """Test that explicit direction parameter overrides detection."""
        parent_role, child_role, _, _ = sample_roles
        # Pass parent->child roles but override direction to child->parent
        prompt = plugin.get_system_prompt(
            parent_role, child_role, direction="child_to_parent"
        )
        
        assert prompt is not None
        assert isinstance(prompt, str)
        assert "Child→Parent" in prompt or "child" in prompt.lower()
