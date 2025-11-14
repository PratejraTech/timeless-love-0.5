"""Analyze sentiment shifts."""

from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...repositories import (
    InteractionRepository,
    MessageOriginalRepository,
    MessageTranslationRepository,
)


class SentimentAnalyzer:
    """Analyzes sentiment in communications."""

    def __init__(self, db: Session):
        """Initialize sentiment analyzer.

        Args:
            db: Database session
        """
        self.db = db
        self.message_repo = MessageOriginalRepository(db)
        self.translation_repo = MessageTranslationRepository(db)
        self.interaction_repo = InteractionRepository(db)

    def calculate_sentiment_curve(
        self,
        relationship_id: UUID,
        period_days: int = 30,
        granularity: str = "daily",
    ) -> list[dict]:
        """Generate time-series sentiment data points.

        Args:
            relationship_id: Relationship ID
            period_days: Number of days to analyze
            granularity: Granularity ("daily", "weekly", "per_message")

        Returns:
            List of sentiment data points
        """
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=10000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        # Get messages
        all_messages = []
        for interaction in interactions:
            messages = self.message_repo.get_by_interaction(interaction.id)
            all_messages.extend(messages)

        # Sort by time
        all_messages.sort(key=lambda m: m.created_at)

        # Extract sentiment from message metadata or translation metadata
        sentiment_points = []
        for message in all_messages:
            # Try to get sentiment from message metadata
            metadata = message.metadata or {}
            sentiment = metadata.get("sentiment", "neutral")

            # Try to get from translation metadata if available
            translations = self.translation_repo.get_by_original_message(message.id)
            if translations:
                trans_metadata = translations[-1].translation_metadata or {}
                emotional_translation = trans_metadata.get("emotional_translation", {})
                if emotional_translation:
                    sentiment = emotional_translation.get("sentiment", sentiment)

            sentiment_points.append(
                {
                    "timestamp": message.created_at.isoformat(),
                    "sentiment": sentiment,
                    "message_id": str(message.id),
                }
            )

        # Aggregate by granularity
        if granularity == "daily":
            return self._aggregate_daily(sentiment_points)
        elif granularity == "weekly":
            return self._aggregate_weekly(sentiment_points)
        else:
            return sentiment_points

    def get_sentiment_trend(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> dict:
        """Calculate sentiment trend (increasing, decreasing, stable).

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Dictionary with trend analysis
        """
        curve = self.calculate_sentiment_curve(relationship_id, period_days, granularity="per_message")

        if len(curve) < 4:
            return {
                "trend": "insufficient_data",
                "direction": "stable",
                "change_magnitude": 0.0,
            }

        # Calculate sentiment scores
        sentiment_scores = {"positive": 1.0, "negative": -1.0, "neutral": 0.0, "mixed": 0.0}
        scores = [sentiment_scores.get(p["sentiment"], 0.0) for p in curve]

        # Split into first and second half
        midpoint = len(scores) // 2
        first_half = scores[:midpoint]
        second_half = scores[midpoint:]

        first_avg = sum(first_half) / len(first_half) if first_half else 0.0
        second_avg = sum(second_half) / len(second_half) if second_half else 0.0

        change_magnitude = second_avg - first_avg

        if change_magnitude > 0.2:
            trend = "increasing"
            direction = "up"
        elif change_magnitude < -0.2:
            trend = "decreasing"
            direction = "down"
        else:
            trend = "stable"
            direction = "stable"

        return {
            "trend": trend,
            "direction": direction,
            "change_magnitude": change_magnitude,
            "first_half_avg": first_avg,
            "second_half_avg": second_avg,
        }

    def detect_sentiment_shifts(
        self,
        relationship_id: UUID,
        period_days: int = 30,
        threshold: float = 0.3,
    ) -> list[dict]:
        """Identify significant sentiment changes.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days
            threshold: Threshold for detecting shifts

        Returns:
            List of detected sentiment shifts
        """
        curve = self.calculate_sentiment_curve(relationship_id, period_days, granularity="per_message")

        if len(curve) < 2:
            return []

        sentiment_scores = {"positive": 1.0, "negative": -1.0, "neutral": 0.0, "mixed": 0.0}
        shifts = []

        for i in range(1, len(curve)):
            prev_score = sentiment_scores.get(curve[i - 1]["sentiment"], 0.0)
            curr_score = sentiment_scores.get(curve[i]["sentiment"], 0.0)

            change = abs(curr_score - prev_score)

            if change >= threshold:
                shifts.append(
                    {
                        "timestamp": curve[i]["timestamp"],
                        "previous_sentiment": curve[i - 1]["sentiment"],
                        "current_sentiment": curve[i]["sentiment"],
                        "change_magnitude": change,
                    }
                )

        return shifts

    def analyze_sentiment_shift(
        self, relationship_id: UUID, period_days: int = 30
    ) -> dict:
        """Analyze sentiment shift over period.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Sentiment shift analysis
        """
        trend = self.get_sentiment_trend(relationship_id, period_days)
        shifts = self.detect_sentiment_shifts(relationship_id, period_days)

        return {
            "overall_sentiment": "neutral",  # Would calculate from curve
            "sentiment_trend": trend["trend"],
            "shift_detected": len(shifts) > 0,
            "shift_count": len(shifts),
            "shifts": shifts,
            "trend_analysis": trend,
        }

    def get_sentiment_distribution(
        self, relationship_id: UUID, limit: int = 100, period_days: int = 30
    ) -> dict:
        """Get sentiment distribution.

        Args:
            relationship_id: Relationship ID
            limit: Number of messages to analyze
            period_days: Period in days

        Returns:
            Sentiment distribution
        """
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=1000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        messages = []
        for interaction in interactions[:limit]:
            msgs = self.message_repo.get_by_interaction(interaction.id)
            messages.extend(msgs)

        # Extract sentiment from metadata
        sentiments = []
        for message in messages:
            metadata = message.metadata or {}
            sentiment = metadata.get("sentiment", "neutral")

            # Try translation metadata
            translations = self.translation_repo.get_by_original_message(message.id)
            if translations:
                trans_metadata = translations[-1].translation_metadata or {}
                emotional_translation = trans_metadata.get("emotional_translation", {})
                if emotional_translation:
                    sentiment = emotional_translation.get("sentiment", sentiment)

            sentiments.append(sentiment)

        # Count distribution
        distribution = {"positive": 0, "negative": 0, "neutral": 0, "mixed": 0}
        for sentiment in sentiments:
            if sentiment in distribution:
                distribution[sentiment] += 1
            else:
                distribution["neutral"] += 1

        return distribution

    def _aggregate_daily(self, sentiment_points: list[dict]) -> list[dict]:
        """Aggregate sentiment points by day.

        Args:
            sentiment_points: List of sentiment points

        Returns:
            Aggregated daily sentiment points
        """
        daily_sentiments = {}
        for point in sentiment_points:
            timestamp = datetime.fromisoformat(point["timestamp"].replace("Z", "+00:00"))
            date_key = timestamp.date()

            if date_key not in daily_sentiments:
                daily_sentiments[date_key] = []

            daily_sentiments[date_key].append(point["sentiment"])

        # Calculate daily average
        aggregated = []
        sentiment_scores = {"positive": 1.0, "negative": -1.0, "neutral": 0.0, "mixed": 0.0}

        for date_key, sentiments in sorted(daily_sentiments.items()):
            scores = [sentiment_scores.get(s, 0.0) for s in sentiments]
            avg_score = sum(scores) / len(scores) if scores else 0.0

            # Map score back to sentiment
            if avg_score > 0.3:
                sentiment = "positive"
            elif avg_score < -0.3:
                sentiment = "negative"
            else:
                sentiment = "neutral"

            aggregated.append(
                {
                    "timestamp": datetime.combine(date_key, datetime.min.time()).isoformat(),
                    "sentiment": sentiment,
                    "avg_score": avg_score,
                    "message_count": len(sentiments),
                }
            )

        return aggregated

    def _aggregate_weekly(self, sentiment_points: list[dict]) -> list[dict]:
        """Aggregate sentiment points by week.

        Args:
            sentiment_points: List of sentiment points

        Returns:
            Aggregated weekly sentiment points
        """
        weekly_sentiments = {}
        for point in sentiment_points:
            timestamp = datetime.fromisoformat(point["timestamp"].replace("Z", "+00:00"))
            year, week, _ = timestamp.date().isocalendar()
            week_key = f"{year}-W{week:02d}"

            if week_key not in weekly_sentiments:
                weekly_sentiments[week_key] = []

            weekly_sentiments[week_key].append(point["sentiment"])

        # Calculate weekly average
        aggregated = []
        sentiment_scores = {"positive": 1.0, "negative": -1.0, "neutral": 0.0, "mixed": 0.0}

        for week_key, sentiments in sorted(weekly_sentiments.items()):
            scores = [sentiment_scores.get(s, 0.0) for s in sentiments]
            avg_score = sum(scores) / len(scores) if scores else 0.0

            if avg_score > 0.3:
                sentiment = "positive"
            elif avg_score < -0.3:
                sentiment = "negative"
            else:
                sentiment = "neutral"

            aggregated.append(
                {
                    "timestamp": week_key,
                    "sentiment": sentiment,
                    "avg_score": avg_score,
                    "message_count": len(sentiments),
                }
            )

        return aggregated

