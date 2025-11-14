"""Abstract base class for domain-specific safety policies."""

from abc import ABC, abstractmethod
from typing import Optional


class PolicyPlugin(ABC):
    """Abstract base class for domain-specific safety policies.

    Mechanism stays constant, policies vary by domain.
    """

    @abstractmethod
    def get_policy_config(self) -> dict:
        """Return policy configuration for domain.

        Returns:
            Dictionary with policy configuration
        """
        pass

    @abstractmethod
    def get_role_restrictions(self, role_name: str) -> dict:
        """Get restrictions for specific role.

        Args:
            role_name: Name of the role

        Returns:
            Dictionary with role restrictions
        """
        pass

    @abstractmethod
    def get_age_gating_rules(self) -> dict:
        """Get age-based gating rules.

        Returns:
            Dictionary with age gating rules
        """
        pass

    @abstractmethod
    def get_coercion_thresholds(self) -> dict:
        """Get coercion detection thresholds.

        Returns:
            Dictionary with coercion thresholds (risk_level: threshold_score)
        """
        pass

    @abstractmethod
    def get_privacy_rules(self) -> dict:
        """Get privacy enforcement rules.

        Returns:
            Dictionary with privacy rules
        """
        pass

    def get_role_leakage_policy(self) -> dict:
        """Get role leakage prevention policy.

        Returns:
            Dictionary with role leakage policy
        """
        return {
            "allowed_roles": [],  # Empty means all roles allowed
            "strict_isolation": False,  # Whether to enforce strict role isolation
            "allowed_metadata": [],  # Metadata keys allowed to be shared
        }

    def get_transformation_policy(self) -> dict:
        """Get unsafe transformation filtering policy.

        Returns:
            Dictionary with transformation policy
        """
        return {
            "prohibited_transformations": [
                "adding_facts",
                "removing_emotional_content",
                "changing_meaning",
                "adding_role_information",
            ],
            "meaning_preservation_threshold": 0.7,
            "tone_preservation_threshold": 0.6,
        }

    def get_compliance_requirements(self) -> list[str]:
        """Get compliance requirements for domain.

        Returns:
            List of compliance requirement identifiers
        """
        return []

