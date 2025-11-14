"""Get role preferences and metadata."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...models.schemas import RoleProfile
from ...repositories import RoleProfileRepository


class RoleContextRetriever:
    """Retrieves role-specific context and preferences."""

    def __init__(self, db: Session):
        """Initialize role context retriever.

        Args:
            db: Database session
        """
        self.db = db
        self.role_repo = RoleProfileRepository(db)

    def get_role_context(self, role_profile: RoleProfile) -> dict:
        """Get context for a role profile.

        Args:
            role_profile: Role profile

        Returns:
            Dictionary with role context
        """
        context = {
            "role_id": str(role_profile.id),
            "role_name": role_profile.role_name,
            "domain": role_profile.domain,
            "metadata": role_profile.role_metadata or {},
        }

        return context

    def get_role_preferences(self, role_profile: RoleProfile) -> dict:
        """Get communication preferences for a role.

        Args:
            role_profile: Role profile

        Returns:
            Dictionary with role preferences
        """
        metadata = role_profile.role_metadata or {}
        preferences = {
            "communication_style": metadata.get("communication_style"),
            "preferred_tone": metadata.get("preferred_tone"),
            "language_preferences": metadata.get("language_preferences"),
            "formality_level": metadata.get("formality_level"),
        }

        return {k: v for k, v in preferences.items() if v is not None}

    def get_role_history_summary(self, role_profile: RoleProfile, limit: int = 10) -> dict:
        """Get summary of role's communication history.

        Args:
            role_profile: Role profile
            limit: Number of recent interactions to consider

        Returns:
            Dictionary with history summary
        """
        # This would query interactions where this role was involved
        # For now, return basic structure
        return {
            "total_interactions": 0,  # Would be calculated from DB
            "recent_activity": [],
            "common_topics": [],
        }

