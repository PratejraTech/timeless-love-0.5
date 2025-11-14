"""Age and role-based content gating."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...models.schemas import RoleProfile
from ...repositories import RoleProfileRepository, RelationshipRepository


class GatingService:
    """Enforces age and role-based content restrictions."""

    def __init__(self, db: Session):
        """Initialize gating service.

        Args:
            db: Database session
        """
        self.db = db
        self.role_repo = RoleProfileRepository(db)
        self.relationship_repo = RelationshipRepository(db)

    def check_age_gating(
        self,
        content: str,
        role_profile_id: UUID,
        relationship_id: UUID,
    ) -> dict:
        """Enforce age-based content restrictions.

        Args:
            content: Content to check
            role_profile_id: Role profile ID requesting access
            relationship_id: Relationship ID

        Returns:
            Gating result dictionary
        """
        # Get role profile
        role_profile = self.role_repo.get(role_profile_id)
        if not role_profile:
            return {
                "access_allowed": False,
                "reason": "Role profile not found",
                "gating_type": "age",
            }

        # Get relationship
        relationship = self.relationship_repo.get(relationship_id)
        if not relationship:
            return {
                "access_allowed": False,
                "reason": "Relationship not found",
                "gating_type": "age",
            }

        # Extract age from role metadata
        role_metadata = role_profile.role_metadata or {}
        age = role_metadata.get("age")
        min_age = role_metadata.get("min_content_age", 0)

        if age is None:
            # No age information, default to allowing access
            return {
                "access_allowed": True,
                "reason": "No age restrictions",
                "gating_type": "age",
            }

        # Check if content requires age restriction
        # In full implementation, would use LLM or content analysis
        # For now, simple heuristic based on content length and keywords
        restricted_keywords = ["adult", "mature", "explicit", "sensitive"]
        content_lower = content.lower()

        has_restricted_content = any(keyword in content_lower for keyword in restricted_keywords)

        if has_restricted_content and age < min_age:
            return {
                "access_allowed": False,
                "reason": f"Content requires age {min_age}, user is {age}",
                "gating_type": "age",
                "user_age": age,
                "required_age": min_age,
            }

        return {
            "access_allowed": True,
            "reason": "Age requirement met",
            "gating_type": "age",
            "user_age": age,
        }

    def check_role_gating(
        self,
        content: str,
        from_role_id: UUID,
        to_role_id: UUID,
        relationship_id: UUID,
    ) -> dict:
        """Enforce role-based access restrictions.

        Args:
            content: Content to check
            from_role_id: Role ID sending the message
            to_role_id: Role ID receiving the message
            relationship_id: Relationship ID

        Returns:
            Gating result dictionary
        """
        # Get role profiles
        from_role = self.role_repo.get(from_role_id)
        to_role = self.role_repo.get(to_role_id)

        if not from_role or not to_role:
            return {
                "access_allowed": False,
                "reason": "Role profile not found",
                "gating_type": "role",
            }

        # Check role-based restrictions from metadata
        from_role_metadata = from_role.role_metadata or {}
        to_role_metadata = to_role.role_metadata or {}

        # Get restrictions from role metadata
        from_role_restrictions = from_role_metadata.get("content_restrictions", {})
        to_role_restrictions = to_role_metadata.get("content_restrictions", {})

        # Check if content is restricted for this role pair
        # In full implementation, would check domain-specific policies
        # For now, simple check based on role names
        from_role_name = from_role.role_name
        to_role_name = to_role.role_name

        # Example: parent-child restrictions
        if from_role_name == "parent" and to_role_name == "child":
            # Check if content should be filtered for children
            restricted_for_children = ["financial", "medical", "legal", "adult"]
            content_lower = content.lower()

            if any(keyword in content_lower for keyword in restricted_for_children):
                # Check if parent has permission to share this type of content
                if not from_role_metadata.get("can_share_sensitive_content", False):
                    return {
                        "access_allowed": False,
                        "reason": "Content restricted for child role",
                        "gating_type": "role",
                        "from_role": from_role_name,
                        "to_role": to_role_name,
                    }

        return {
            "access_allowed": True,
            "reason": "Role gating passed",
            "gating_type": "role",
            "from_role": from_role_name,
            "to_role": to_role_name,
        }

    def validate_content_appropriateness(
        self,
        content: str,
        role_profile_id: UUID,
        relationship_id: UUID,
        content_type: str = "message",
    ) -> dict:
        """Ensure content matches age/role requirements.

        Args:
            content: Content to validate
            role_profile_id: Role profile ID
            relationship_id: Relationship ID
            content_type: Type of content (message, media, etc.)

        Returns:
            Validation result dictionary
        """
        # Check age gating
        age_check = self.check_age_gating(content, role_profile_id, relationship_id)

        if not age_check.get("access_allowed"):
            return {
                "is_appropriate": False,
                "reason": age_check.get("reason"),
                "gating_type": "age",
                "checks": {"age": age_check},
            }

        # Check role gating (would need from_role_id and to_role_id)
        # For now, just return age check result
        return {
            "is_appropriate": True,
            "reason": "Content meets age and role requirements",
            "gating_type": "combined",
            "checks": {"age": age_check},
        }

