"""Generate RelationshipMetrics."""

from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...models.schemas import RelationshipMetricsCreate
from ...repositories import (
    InteractionRepository,
    MessageOriginalRepository,
    RelationshipMetricsRepository,
)
from .communication_balance_analyzer import CommunicationBalanceAnalyzer
from .repair_escalation_analyzer import RepairEscalationAnalyzer
from .sentiment_analyzer import SentimentAnalyzer
from .stability_analyzer import StabilityAnalyzer
from .intensity_analyzer import IntensityAnalyzer
from .topic_pattern_analyzer import TopicPatternAnalyzer


class MetricsGenerator:
    """Generates relationship metrics."""

    def __init__(self, db: Session):
        """Initialize metrics generator.

        Args:
            db: Database session
        """
        self.db = db
        self.metrics_repo = RelationshipMetricsRepository(db)
        self.interaction_repo = InteractionRepository(db)
        self.message_repo = MessageOriginalRepository(db)
        self.sentiment_analyzer = SentimentAnalyzer(db)
        self.intensity_analyzer = IntensityAnalyzer(db)
        self.stability_analyzer = StabilityAnalyzer(db)
        self.communication_balance_analyzer = CommunicationBalanceAnalyzer(db)
        self.repair_escalation_analyzer = RepairEscalationAnalyzer(db)
        self.topic_pattern_analyzer = TopicPatternAnalyzer(db)

    def generate_communication_frequency_metric(
        self, relationship_id: UUID, period_days: int = 7
    ) -> Optional[RelationshipMetricsCreate]:
        """Generate communication frequency metric.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Created metric or None
        """
        # Get interactions in period
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=1000
        )

        # Filter by period
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        recent_interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        # Calculate frequency (interactions per day)
        frequency = len(recent_interactions) / period_days if period_days > 0 else 0

        metric_create = RelationshipMetricsCreate(
            relationship_id=relationship_id,
            metric_type="communication_frequency",
            metric_value=float(frequency),
            metric_unit="interactions_per_day",
            period_start=cutoff_date,
            period_end=datetime.utcnow(),
            metadata={"interaction_count": len(recent_interactions), "period_days": period_days},
        )

        return self.metrics_repo.create_from_schema(metric_create)

    def generate_message_count_metric(
        self, relationship_id: UUID, period_days: int = 7
    ) -> Optional[RelationshipMetricsCreate]:
        """Generate message count metric.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Created metric or None
        """
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=1000
        )

        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        recent_interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        # Count messages
        message_count = 0
        for interaction in recent_interactions:
            messages = self.message_repo.get_by_interaction(interaction.id)
            message_count += len(messages)

        metric_create = RelationshipMetricsCreate(
            relationship_id=relationship_id,
            metric_type="message_count",
            metric_value=float(message_count),
            metric_unit="messages",
            period_start=cutoff_date,
            period_end=datetime.utcnow(),
            metadata={"period_days": period_days},
        )

        return self.metrics_repo.create_from_schema(metric_create)

    def generate_sentiment_curve_metric(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> Optional[RelationshipMetricsCreate]:
        """Generate sentiment curve metric.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Created metric or None
        """
        # Calculate sentiment curve
        sentiment_curve = self.sentiment_analyzer.calculate_sentiment_curve(
            relationship_id, period_days, granularity="daily"
        )
        trend = self.sentiment_analyzer.get_sentiment_trend(relationship_id, period_days)

        cutoff_date = datetime.utcnow() - timedelta(days=period_days)

        metric_create = RelationshipMetricsCreate(
            relationship_id=relationship_id,
            metric_type="sentiment_curve",
            metric_value=trend.get("change_magnitude", 0.0),
            metric_unit="sentiment_change",
            period_start=cutoff_date,
            period_end=datetime.utcnow(),
            metadata={
                "sentiment_curve": sentiment_curve,
                "trend": trend.get("trend"),
                "direction": trend.get("direction"),
                "first_half_avg": trend.get("first_half_avg"),
                "second_half_avg": trend.get("second_half_avg"),
            },
        )

        return self.metrics_repo.create_from_schema(metric_create)

    def generate_emotional_intensity_metric(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> Optional[RelationshipMetricsCreate]:
        """Generate emotional intensity metric.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Created metric or None
        """
        # Calculate intensity curve
        intensity_curve = self.intensity_analyzer.calculate_intensity_curve(
            relationship_id, period_days, granularity="daily"
        )
        peaks = self.intensity_analyzer.get_intensity_peaks(relationship_id, period_days)
        avg_intensity = self.intensity_analyzer.calculate_average_intensity(
            relationship_id, period_days=period_days
        )

        cutoff_date = datetime.utcnow() - timedelta(days=period_days)

        metric_create = RelationshipMetricsCreate(
            relationship_id=relationship_id,
            metric_type="emotional_intensity",
            metric_value=avg_intensity,
            metric_unit="intensity_0_10",
            period_start=cutoff_date,
            period_end=datetime.utcnow(),
            metadata={
                "intensity_curve": intensity_curve,
                "peaks": peaks,
                "peak_count": len(peaks),
                "average_intensity": avg_intensity,
            },
        )

        return self.metrics_repo.create_from_schema(metric_create)

    def generate_stability_metric(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> Optional[RelationshipMetricsCreate]:
        """Generate stability score metric.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Created metric or None
        """
        stability_score = self.stability_analyzer.calculate_stability_score(
            relationship_id, period_days
        )

        cutoff_date = datetime.utcnow() - timedelta(days=period_days)

        metric_create = RelationshipMetricsCreate(
            relationship_id=relationship_id,
            metric_type="stability_score",
            metric_value=stability_score,
            metric_unit="score_0_1",
            period_start=cutoff_date,
            period_end=datetime.utcnow(),
            metadata={"stability_score": stability_score},
        )

        return self.metrics_repo.create_from_schema(metric_create)

    def generate_volatility_metric(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> Optional[RelationshipMetricsCreate]:
        """Generate volatility index metric.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Created metric or None
        """
        volatility = self.stability_analyzer.measure_volatility(relationship_id, period_days)
        volatility_index = volatility.get("volatility_index", 0.0)

        cutoff_date = datetime.utcnow() - timedelta(days=period_days)

        metric_create = RelationshipMetricsCreate(
            relationship_id=relationship_id,
            metric_type="volatility_index",
            metric_value=volatility_index,
            metric_unit="index_0_1",
            period_start=cutoff_date,
            period_end=datetime.utcnow(),
            metadata={
                "volatility_index": volatility_index,
                "response_time_variance": volatility.get("response_time_variance"),
                "sentiment_variance": volatility.get("sentiment_variance"),
                "intensity_variance": volatility.get("intensity_variance"),
            },
        )

        return self.metrics_repo.create_from_schema(metric_create)

    def generate_communication_imbalance_metric(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> Optional[RelationshipMetricsCreate]:
        """Generate communication imbalance metric.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Created metric or None
        """
        imbalance = self.communication_balance_analyzer.calculate_communication_imbalance(
            relationship_id, period_days
        )
        turn_taking_balance = self.communication_balance_analyzer.calculate_turn_taking_balance(
            relationship_id, period_days
        )

        cutoff_date = datetime.utcnow() - timedelta(days=period_days)

        metric_create = RelationshipMetricsCreate(
            relationship_id=relationship_id,
            metric_type="communication_imbalance",
            metric_value=imbalance.get("imbalance_score", 0.0),
            metric_unit="imbalance_0_1",
            period_start=cutoff_date,
            period_end=datetime.utcnow(),
            metadata={
                "imbalance_score": imbalance.get("imbalance_score"),
                "message_distribution": imbalance.get("message_distribution"),
                "turn_taking_balance": turn_taking_balance,
                "total_messages": imbalance.get("total_messages"),
            },
        )

        return self.metrics_repo.create_from_schema(metric_create)

    def generate_repair_frequency_metric(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> Optional[RelationshipMetricsCreate]:
        """Generate repair attempt frequency metric.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Created metric or None
        """
        repair_frequency = self.repair_escalation_analyzer.calculate_repair_frequency(
            relationship_id, period_days
        )

        cutoff_date = datetime.utcnow() - timedelta(days=period_days)

        metric_create = RelationshipMetricsCreate(
            relationship_id=relationship_id,
            metric_type="repair_attempt_frequency",
            metric_value=repair_frequency.get("frequency_per_day", 0.0),
            metric_unit="repairs_per_day",
            period_start=cutoff_date,
            period_end=datetime.utcnow(),
            metadata={
                "repair_attempt_count": repair_frequency.get("repair_attempt_count"),
                "frequency_per_day": repair_frequency.get("frequency_per_day"),
                "frequency_per_week": repair_frequency.get("frequency_per_week"),
                "role_distribution": repair_frequency.get("role_distribution"),
            },
        )

        return self.metrics_repo.create_from_schema(metric_create)

    def generate_escalation_pattern_metric(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> Optional[RelationshipMetricsCreate]:
        """Generate escalation pattern metric.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Created metric or None
        """
        escalations = self.repair_escalation_analyzer.detect_escalations(
            relationship_id, period_days
        )
        resolution = self.repair_escalation_analyzer.track_escalation_resolution(
            relationship_id, period_days * 2  # Longer period to assess resolution
        )

        cutoff_date = datetime.utcnow() - timedelta(days=period_days)

        metric_create = RelationshipMetricsCreate(
            relationship_id=relationship_id,
            metric_type="escalation_pattern",
            metric_value=float(len(escalations)),
            metric_unit="escalation_count",
            period_start=cutoff_date,
            period_end=datetime.utcnow(),
            metadata={
                "escalation_count": len(escalations),
                "resolution_rate": resolution.get("resolution_rate", 0.0),
                "escalations": escalations[:10],  # Limit to top 10
                "resolutions": resolution.get("resolutions", [])[:10],
            },
        )

        return self.metrics_repo.create_from_schema(metric_create)

    def generate_topic_recurrence_metric(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> Optional[RelationshipMetricsCreate]:
        """Generate topic recurrence metric.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Created metric or None
        """
        recurrence = self.topic_pattern_analyzer.calculate_topic_recurrence(
            relationship_id, period_days
        )
        hot_topics = self.topic_pattern_analyzer.identify_hot_topics(
            relationship_id, period_days, threshold=2
        )

        cutoff_date = datetime.utcnow() - timedelta(days=period_days)

        metric_create = RelationshipMetricsCreate(
            relationship_id=relationship_id,
            metric_type="topic_recurrence",
            metric_value=float(recurrence.get("total_topic_occurrences", 0)),
            metric_unit="topic_occurrences",
            period_start=cutoff_date,
            period_end=datetime.utcnow(),
            metadata={
                "unique_topics": recurrence.get("unique_topics"),
                "total_topic_occurrences": recurrence.get("total_topic_occurrences"),
                "hot_topics": hot_topics[:10],  # Top 10 hot topics
                "topic_recurrence": recurrence.get("topic_recurrence", [])[:10],
            },
        )

        return self.metrics_repo.create_from_schema(metric_create)

    def generate_all_metrics(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> list[RelationshipMetricsCreate]:
        """Generate all available metrics for a relationship.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            List of created metrics
        """
        metrics = []

        # Generate all metrics
        metric_generators = [
            ("communication_frequency", self.generate_communication_frequency_metric),
            ("message_count", self.generate_message_count_metric),
            ("sentiment_curve", self.generate_sentiment_curve_metric),
            ("emotional_intensity", self.generate_emotional_intensity_metric),
            ("stability_score", self.generate_stability_metric),
            ("volatility_index", self.generate_volatility_metric),
            ("communication_imbalance", self.generate_communication_imbalance_metric),
            ("repair_attempt_frequency", self.generate_repair_frequency_metric),
            ("escalation_pattern", self.generate_escalation_pattern_metric),
            ("topic_recurrence", self.generate_topic_recurrence_metric),
        ]

        for metric_name, generator_func in metric_generators:
            try:
                metric = generator_func(relationship_id, period_days)
                if metric:
                    metrics.append(metric)
            except Exception:
                # Log error but continue with other metrics
                continue

        return metrics

