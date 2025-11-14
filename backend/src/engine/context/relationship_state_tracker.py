"""Track relationship state."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...repositories import (
    InteractionRepository,
    RelationshipMetricsRepository,
    RelationshipRepository,
)


class RelationshipStateTracker:
    """Tracks relationship state and evolution."""

    def __init__(self, db: Session):
        """Initialize relationship state tracker.

        Args:
            db: Database session
        """
        self.db = db
        self.relationship_repo = RelationshipRepository(db)
        self.interaction_repo = InteractionRepository(db)
        self.metrics_repo = RelationshipMetricsRepository(db)

    def get_relationship_state(self, relationship_id: UUID) -> dict:
        """Get current relationship state.

        Args:
            relationship_id: Relationship ID

        Returns:
            Dictionary with relationship state
        """
        relationship = self.relationship_repo.get(relationship_id)
        if not relationship:
            return {}

        # Get recent interactions
        recent_interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=10
        )

        # Get recent metrics
        # This would query RelationshipMetrics
        # For now, return basic structure

        state = {
            "relationship_id": str(relationship_id),
            "domain": relationship.domain,
            "metadata": relationship.relationship_metadata or {},
            "recent_activity_count": len(recent_interactions),
            "communication_frequency": self._calculate_frequency(recent_interactions),
            "relationship_health": "unknown",  # Would be calculated from metrics
        }

        return state

    def _calculate_frequency(self, interactions: list) -> str:
        """Calculate communication frequency from interactions.

        Args:
            interactions: List of interactions

        Returns:
            Frequency description
        """
        if not interactions:
            return "none"

        # Simple heuristic based on count
        if len(interactions) >= 10:
            return "high"
        elif len(interactions) >= 5:
            return "medium"
        else:
            return "low"

    def get_relationship_context(
        self, relationship_id: UUID, include_metrics: bool = True
    ) -> dict:
        """Get comprehensive relationship context.

        Args:
            relationship_id: Relationship ID
            include_metrics: Whether to include metrics

        Returns:
            Dictionary with relationship context
        """
        state = self.get_relationship_state(relationship_id)

        if include_metrics:
            # This would fetch and include relationship metrics
            state["metrics"] = {}

        return state

