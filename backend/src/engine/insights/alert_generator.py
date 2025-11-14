"""Generate RelationshipAlerts."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...models.schemas import RelationshipAlertCreate, RelationshipAlert
from ...repositories import RelationshipAlertRepository


class AlertGenerator:
    """Generates relationship alerts for anomalies."""

    def __init__(self, db: Session):
        """Initialize alert generator.

        Args:
            db: Database session
        """
        self.db = db
        self.alert_repo = RelationshipAlertRepository(db)

    def generate_communication_gap_alert(
        self,
        relationship_id: UUID,
        gap_days: int,
        normal_average: float,
    ) -> Optional[RelationshipAlert]:
        """Generate alert for communication gap.

        Args:
            relationship_id: Relationship ID
            gap_days: Number of days without communication
            normal_average: Normal average days between communications

        Returns:
            Created alert or None
        """
        if gap_days <= normal_average * 2:
            return None  # Not significant enough

        severity = "high" if gap_days > normal_average * 3 else "medium"

        alert_create = RelationshipAlertCreate(
            relationship_id=relationship_id,
            alert_type="communication_gap",
            severity=severity,
            title=f"Unusual communication gap detected ({gap_days} days)",
            description=f"No communication for {gap_days} days, exceeding normal pattern of {normal_average:.1f} days",
            detected_at=datetime.utcnow(),
            metadata={"gap_days": gap_days, "normal_average": normal_average},
        )

        return self.alert_repo.create_from_schema(alert_create)

    def generate_sentiment_drop_alert(
        self,
        relationship_id: UUID,
        sentiment_change: float,
    ) -> Optional[RelationshipAlert]:
        """Generate alert for sentiment drop.

        Args:
            relationship_id: Relationship ID
            sentiment_change: Change in sentiment score

        Returns:
            Created alert or None
        """
        if sentiment_change > -0.3:
            return None  # Not significant enough

        severity = "critical" if sentiment_change < -0.6 else "high"

        alert_create = RelationshipAlertCreate(
            relationship_id=relationship_id,
            alert_type="sentiment_drop",
            severity=severity,
            title="Significant sentiment drop detected",
            description=f"Sentiment has dropped by {abs(sentiment_change):.2f} points",
            detected_at=datetime.utcnow(),
            metadata={"sentiment_change": sentiment_change},
        )

        return self.alert_repo.create_from_schema(alert_create)

