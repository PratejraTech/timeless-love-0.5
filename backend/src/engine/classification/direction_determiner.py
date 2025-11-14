"""Determine translation direction (A_TO_B or B_TO_A)."""

from enum import Enum
from typing import Optional

from ...models.schemas import Interaction, RoleProfile


class TranslationDirection(str, Enum):
    """Translation direction enum."""

    A_TO_B = "A_TO_B"  # From Role A to Role B
    B_TO_A = "B_TO_A"  # From Role B to Role A


class DirectionDeterminer:
    """Determines translation direction from interaction or roles."""

    @staticmethod
    def determine_from_interaction(interaction: Interaction) -> TranslationDirection:
        """Determine direction from interaction.

        Args:
            interaction: Interaction object

        Returns:
            Translation direction
        """
        # Direction is implicit in interaction structure
        # from_role_profile_id -> to_role_profile_id = A_TO_B
        return TranslationDirection.A_TO_B

    @staticmethod
    def determine_from_roles(
        from_role: RoleProfile, to_role: RoleProfile
    ) -> TranslationDirection:
        """Determine direction from role profiles.

        Args:
            from_role: From role profile
            to_role: To role profile

        Returns:
            Translation direction
        """
        # Simple determination: from_role -> to_role = A_TO_B
        # In practice, this could be more sophisticated based on role metadata
        return TranslationDirection.A_TO_B

    @staticmethod
    def determine(
        interaction: Optional[Interaction] = None,
        from_role: Optional[RoleProfile] = None,
        to_role: Optional[RoleProfile] = None,
    ) -> TranslationDirection:
        """Determine direction from available information.

        Args:
            interaction: Interaction object (preferred)
            from_role: From role profile
            to_role: To role profile

        Returns:
            Translation direction
        """
        if interaction:
            return DirectionDeterminer.determine_from_interaction(interaction)

        if from_role and to_role:
            return DirectionDeterminer.determine_from_roles(from_role, to_role)

        # Default to A_TO_B if cannot determine
        return TranslationDirection.A_TO_B

