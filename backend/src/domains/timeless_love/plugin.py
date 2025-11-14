"""Timeless Love domain plugin implementation.

This domain plugin handles family relationships (parent-child-grandparent) with a focus on
preserving emotional depth and meaning in translations across generations.
"""

from typing import Optional
from uuid import UUID

from ...domains.base import DomainPlugin
from ...models.schemas import MessageOriginal, RoleProfile


class TimelessLoveDomainPlugin(DomainPlugin):
    """Domain plugin for family relationships (parent-child-grandparent)."""

    @property
    def domain_name(self) -> str:
        """Return the domain identifier."""
        return "timeless_love"

    def validate_role_profile(self, role_profile: RoleProfile) -> bool:
        """Validate that a role profile is valid for the timeless love domain.

        Valid roles include: parent, child, grandparent, grandchild, adult, adult_child.
        """
        if role_profile.domain != self.domain_name:
            return False

        # Define valid role names for timeless love domain (family relationships only)
        valid_roles = [
            "parent",
            "child",
            "grandparent",
            "grandchild",
            "adult",  # Generic adult role
            "adult_child",  # Adult child of parent
        ]

        return role_profile.role_name.lower() in [r.lower() for r in valid_roles]

    def get_translation_context(
        self,
        message_original: MessageOriginal,
        from_role_profile: RoleProfile,
        to_role_profile: RoleProfile,
    ) -> dict:
        """Get domain-specific context for translation in family relationships.

        Provides context about the family relationship (parent-child-grandparent), emotional tone,
        and role-specific communication styles.
        """
        base_context = {
            "domain": self.domain_name,
            "from_role": from_role_profile.role_name,
            "to_role": to_role_profile.role_name,
            "relationship_type": from_role_profile.role_metadata.get("relationship_type", "family"),
            "communication_style": from_role_profile.role_metadata.get("communication_style", "caring"),
            "emotional_depth": from_role_profile.role_metadata.get("emotional_depth", "deep"),
        }

        # Add relationship-specific context if available
        relationship_context = from_role_profile.role_metadata.get("relationship_context", {})
        if relationship_context:
            base_context.update({
                "relationship_duration": relationship_context.get("duration"),
                "relationship_stage": relationship_context.get("stage"),
                "generational_distance": relationship_context.get("generational_distance"),  # e.g., 1 for parent-child, 2 for grandparent-grandchild
            })

        # Add message-specific context
        message_metadata = message_original.metadata or {}
        base_context.update({
            "message_sentiment": message_metadata.get("sentiment"),
            "message_intensity": message_metadata.get("intensity"),
            "message_category": message_metadata.get("category"),  # e.g., "guidance", "affection", "support", "instruction", "boundary", "encouragement"
        })

        return base_context

    def enrich_role_metadata(self, role_profile: RoleProfile) -> dict:
        """Enrich role profile with timeless love domain-specific metadata for family relationships."""
        return {
            "domain_version": "1.0",
            "relationship_type": role_profile.role_metadata.get("relationship_type", "family"),
            "communication_style": role_profile.role_metadata.get("communication_style", "caring"),
            "emotional_depth": role_profile.role_metadata.get("emotional_depth", "deep"),
        }

    def enrich_relationship_metadata(self, relationship_id: UUID) -> dict:
        """Enrich relationship with timeless love domain-specific metadata for family relationships."""
        return {
            "domain": self.domain_name,
            "domain_version": "1.0",
            "relationship_category": "family",
        }

    def _detect_direction(self, from_role: RoleProfile, to_role: RoleProfile) -> str:
        """Detect translation direction (parent_to_child or child_to_parent).

        Args:
            from_role: From role profile
            to_role: To role profile

        Returns:
            "parent_to_child" or "child_to_parent"
        """
        # Parent roles: parent, grandparent, adult
        parent_roles = {"parent", "grandparent", "adult"}
        # Child roles: child, grandchild, adult_child
        child_roles = {"child", "grandchild", "adult_child"}

        from_role_name = from_role.role_name.lower()
        to_role_name = to_role.role_name.lower()

        if from_role_name in parent_roles and to_role_name in child_roles:
            return "parent_to_child"
        elif from_role_name in child_roles and to_role_name in parent_roles:
            return "child_to_parent"
        else:
            # Default fallback (could also be more sophisticated based on age metadata)
            return "parent_to_child"

    def get_system_prompt(
        self,
        from_role: RoleProfile,
        to_role: RoleProfile,
        direction: Optional[str] = None,
    ) -> Optional[str]:
        """Get timeless love domain-specific system prompt.

        Returns the official prompt based on translation direction.

        Args:
            from_role: From role profile
            to_role: To role profile
            direction: Translation direction (optional, can be inferred)

        Returns:
            System prompt string or None to use default
        """
        if direction is None:
            direction = self._detect_direction(from_role, to_role)

        if direction == "parent_to_child":
            from .prompts.parent_to_child import PARENT_TO_CHILD_SYSTEM_PROMPT
            return PARENT_TO_CHILD_SYSTEM_PROMPT
        elif direction == "child_to_parent":
            from .prompts.child_to_parent import CHILD_TO_PARENT_SYSTEM_PROMPT
            return CHILD_TO_PARENT_SYSTEM_PROMPT
        else:
            # Fallback to generic system prompt
            from .prompts.system import SYSTEM_PROMPT
            return SYSTEM_PROMPT

