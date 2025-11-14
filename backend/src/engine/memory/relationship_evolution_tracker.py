"""Track relationship changes over time."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...repositories import (
    InteractionRepository,
    MessageOriginalRepository,
    RelationshipMetricsRepository,
    RelationshipRepository,
)


class RelationshipEvolutionTracker:
    """Tracks relationship evolution over time."""

    def __init__(self, db: Session):
        """Initialize relationship evolution tracker.

        Args:
            db: Database session
        """
        self.db = db
        self.relationship_repo = RelationshipRepository(db)
        self.interaction_repo = InteractionRepository(db)
        self.message_repo = MessageOriginalRepository(db)
        self.metrics_repo = RelationshipMetricsRepository(db)

    def track_evolution(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> dict:
        """Track relationship evolution over a period.

        Args:
            relationship_id: Relationship ID
            period_days: Number of days to analyze

        Returns:
            Evolution tracking data
        """
        # Get recent interactions
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=100
        )

        # Calculate evolution metrics
        evolution_data = {
            "relationship_id": str(relationship_id),
            "period_days": period_days,
            "interaction_count": len(interactions),
            "communication_frequency": self._calculate_frequency(interactions),
            "evolution_summary": "stable",  # Would be calculated from metrics
        }

        return evolution_data

    def _calculate_frequency(self, interactions: list) -> str:
        """Calculate communication frequency.

        Args:
            interactions: List of interactions

        Returns:
            Frequency description
        """
        if not interactions:
            return "none"

        if len(interactions) >= 20:
            return "high"
        elif len(interactions) >= 10:
            return "medium"
        else:
            return "low"

