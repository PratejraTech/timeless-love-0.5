"""Detect communication trends."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...repositories import InteractionRepository, MessageOriginalRepository


class TrendDetector:
    """Detects trends in communication patterns."""

    def __init__(self, db: Session):
        """Initialize trend detector.

        Args:
            db: Database session
        """
        self.db = db
        self.interaction_repo = InteractionRepository(db)
        self.message_repo = MessageOriginalRepository(db)

    def detect_communication_trend(
        self, relationship_id: UUID, period_days: int = 30
    ) -> dict:
        """Detect communication trend over period.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Trend analysis dictionary
        """
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=1000
        )

        # Simple trend detection: compare first half vs second half
        if len(interactions) < 4:
            return {"trend": "insufficient_data", "direction": "stable"}

        midpoint = len(interactions) // 2
        first_half = interactions[:midpoint]
        second_half = interactions[midpoint:]

        first_half_count = len(first_half)
        second_half_count = len(second_half)

        if second_half_count > first_half_count * 1.2:
            trend = "increasing"
        elif second_half_count < first_half_count * 0.8:
            trend = "decreasing"
        else:
            trend = "stable"

        return {
            "trend": trend,
            "direction": "up" if trend == "increasing" else "down" if trend == "decreasing" else "stable",
            "first_half_count": first_half_count,
            "second_half_count": second_half_count,
        }

