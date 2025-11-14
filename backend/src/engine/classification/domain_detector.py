"""Detect domain from content/context."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...domains.base import DomainPlugin
from ...repositories import RelationshipRepository


class DomainDetector:
    """Detects domain from content, context, or relationship."""

    def __init__(self, db: Session, domain_plugins: dict[str, DomainPlugin]):
        """Initialize domain detector.

        Args:
            db: Database session
            domain_plugins: Dictionary mapping domain names to domain plugins
        """
        self.db = db
        self.relationship_repo = RelationshipRepository(db)
        self.domain_plugins = domain_plugins

    def detect_from_relationship(self, relationship_id: UUID) -> Optional[str]:
        """Detect domain from relationship.

        Args:
            relationship_id: Relationship ID

        Returns:
            Domain name or None if not found
        """
        relationship = self.relationship_repo.get(relationship_id)
        if relationship:
            return relationship.domain
        return None

    def detect_from_content(self, content: str, metadata: Optional[dict] = None) -> Optional[str]:
        """Detect domain from content using domain plugins.

        Args:
            content: Message content
            metadata: Additional metadata

        Returns:
            Domain name or None if cannot be determined
        """
        # Try each domain plugin to see if it recognizes the content
        for domain_name, plugin in self.domain_plugins.items():
            # This is a simple heuristic - in production, this could use LLM classification
            # For now, we'll rely on relationship context or explicit metadata
            pass

        # Check metadata for explicit domain
        if metadata and "domain" in metadata:
            return metadata.get("domain")

        return None

    def detect(
        self,
        relationship_id: Optional[UUID] = None,
        content: Optional[str] = None,
        metadata: Optional[dict] = None,
    ) -> Optional[str]:
        """Detect domain from available information.

        Args:
            relationship_id: Relationship ID (preferred method)
            content: Message content
            metadata: Additional metadata

        Returns:
            Domain name or None if cannot be determined
        """
        # Prefer relationship-based detection
        if relationship_id:
            domain = self.detect_from_relationship(relationship_id)
            if domain:
                return domain

        # Fall back to content-based detection
        if content:
            domain = self.detect_from_content(content, metadata)
            if domain:
                return domain

        # Check metadata
        if metadata and "domain" in metadata:
            return metadata.get("domain")

        return None

