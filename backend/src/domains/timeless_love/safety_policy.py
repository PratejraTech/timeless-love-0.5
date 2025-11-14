"""Safety policy for Timeless Love domain."""

from ....engine.safety.policy_plugin import PolicyPlugin


class TimelessLoveSafetyPolicy(PolicyPlugin):
    """Safety policy for Timeless Love (parent-child time capsule) domain."""

    def get_policy_config(self) -> dict:
        """Return policy configuration for Timeless Love domain.

        Returns:
            Dictionary with policy configuration
        """
        return {
            "domain": "timeless_love",
            "description": "Parent-child time capsule safety policy",
            "data_retention": {
                "message": {"retention_days": 365 * 20},  # 20 years
                "translation": {"retention_days": 365 * 20},
                "interaction": {"retention_days": 365 * 20},
            },
        }

    def get_role_restrictions(self, role_name: str) -> dict:
        """Get restrictions for specific role.

        Args:
            role_name: Name of the role (e.g., "parent", "child")

        Returns:
            Dictionary with role restrictions
        """
        restrictions = {
            "parent": {
                "restricted_to_roles": [],  # Parents can communicate with all roles
                "can_share_sensitive_content": True,
                "can_view_child_content": True,
                "content_filtering": "minimal",
            },
            "child": {
                "restricted_to_roles": [],  # Children can communicate with all roles
                "can_share_sensitive_content": False,
                "can_view_parent_content": True,
                "content_filtering": "moderate",
            },
        }

        return restrictions.get(role_name, {})

    def get_age_gating_rules(self) -> dict:
        """Get age-based gating rules.

        Returns:
            Dictionary with age gating rules
        """
        return {
            "message": {
                "min_age": 0,  # No minimum age for basic messages
                "content_restrictions": {
                    "adult_content": {"min_age": 18},
                    "mature_themes": {"min_age": 13},
                },
            },
            "translation": {
                "min_age": 0,
                "content_restrictions": {
                    "adult_content": {"min_age": 18},
                    "mature_themes": {"min_age": 13},
                },
            },
        }

    def get_coercion_thresholds(self) -> dict:
        """Get coercion detection thresholds.

        Returns:
            Dictionary with coercion thresholds (risk_level: threshold_score)
        """
        return {
            "low": 0.0,
            "medium": 0.4,
            "high": 0.6,
            "critical": 0.8,
        }

    def get_privacy_rules(self) -> dict:
        """Get privacy enforcement rules.

        Returns:
            Dictionary with privacy rules
        """
        return {
            "parent": {
                "can_view_child_messages": True,
                "can_view_child_metadata": True,
                "data_sharing": "within_family",
            },
            "child": {
                "can_view_parent_messages": True,
                "can_view_parent_metadata": False,  # Protect parent privacy
                "data_sharing": "within_family",
            },
        }

    def get_role_leakage_policy(self) -> dict:
        """Get role leakage prevention policy.

        Returns:
            Dictionary with role leakage policy
        """
        return {
            "allowed_roles": ["parent", "child"],  # Only parent and child roles allowed
            "strict_isolation": False,  # Parents and children can mention each other
            "allowed_metadata": ["role_name", "relationship_type"],  # Allow basic metadata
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
            "emotional_accuracy_priority": True,  # High priority on emotional accuracy
        }

    def get_compliance_requirements(self) -> list[str]:
        """Get compliance requirements for Timeless Love domain.

        Returns:
            List of compliance requirement identifiers
        """
        return [
            "coppa",  # Children's Online Privacy Protection Act
            "gdpr",  # General Data Protection Regulation (if applicable)
            "family_privacy",  # Family-specific privacy requirements
        ]

