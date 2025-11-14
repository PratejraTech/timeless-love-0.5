"""Identify Role A and Role B."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...models.schemas import RoleProfile
from ...repositories import InteractionRepository, RoleProfileRepository


class RoleIdentifier:
    """Identifies Role A and Role B from interaction or context."""

    def __init__(self, db: Session):
        """Initialize role identifier.

        Args:
            db: Database session
        """
        self.db = db
        self.role_repo = RoleProfileRepository(db)
        self.interaction_repo = InteractionRepository(db)

    def identify_from_interaction(
        self, interaction_id: UUID
    ) -> tuple[Optional[RoleProfile], Optional[RoleProfile]]:
        """Identify roles from interaction.

        Args:
            interaction_id: Interaction ID

        Returns:
            Tuple of (from_role_profile, to_role_profile)
        """
        interaction = self.interaction_repo.get(interaction_id)
        if not interaction:
            return None, None

        from_role = self.role_repo.get(interaction.from_role_profile_id)
        to_role = self.role_repo.get(interaction.to_role_profile_id)

        return from_role, to_role

    def identify_from_role_ids(
        self, from_role_id: UUID, to_role_id: UUID
    ) -> tuple[Optional[RoleProfile], Optional[RoleProfile]]:
        """Identify roles from role IDs.

        Args:
            from_role_id: From role profile ID
            to_role_id: To role profile ID

        Returns:
            Tuple of (from_role_profile, to_role_profile)
        """
        from_role = self.role_repo.get(from_role_id)
        to_role = self.role_repo.get(to_role_id)

        return from_role, to_role

    def identify(
        self,
        interaction_id: Optional[UUID] = None,
        from_role_id: Optional[UUID] = None,
        to_role_id: Optional[UUID] = None,
    ) -> tuple[Optional[RoleProfile], Optional[RoleProfile]]:
        """Identify roles from available information.

        Args:
            interaction_id: Interaction ID (preferred)
            from_role_id: From role profile ID
            to_role_id: To role profile ID

        Returns:
            Tuple of (from_role_profile, to_role_profile)
        """
        if interaction_id:
            return self.identify_from_interaction(interaction_id)

        if from_role_id and to_role_id:
            return self.identify_from_role_ids(from_role_id, to_role_id)

        return None, None

