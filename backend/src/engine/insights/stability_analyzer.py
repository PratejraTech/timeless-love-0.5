"""Stability and volatility analysis for relationships."""

from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID

import statistics
from sqlalchemy.orm import Session

from ...repositories import (
    InteractionRepository,
    MessageOriginalRepository,
    MessageTranslationRepository,
)


class StabilityAnalyzer:
    """Analyzes relationship stability and volatility."""

    def __init__(self, db: Session):
        """Initialize stability analyzer.

        Args:
            db: Database session
        """
        self.db = db
        self.interaction_repo = InteractionRepository(db)
        self.message_repo = MessageOriginalRepository(db)
        self.translation_repo = MessageTranslationRepository(db)

    def calculate_stability_score(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> float:
        """Compute relationship stability score.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Stability score (0.0-1.0, higher = more stable)
        """
        # Get interactions in period
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=10000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        if len(interactions) < 4:
            return 0.5  # Neutral if insufficient data

        # Calculate variance in multiple dimensions
        # 1. Communication frequency variance
        interactions_per_day = {}
        for interaction in interactions:
            date_key = interaction.created_at.date()
            interactions_per_day[date_key] = interactions_per_day.get(date_key, 0) + 1

        frequency_variance = statistics.variance(list(interactions_per_day.values())) if len(interactions_per_day) > 1 else 0.0

        # 2. Sentiment variance
        messages = []
        for interaction in interactions:
            msgs = self.message_repo.get_by_interaction(interaction.id)
            messages.extend(msgs)

        sentiment_scores = []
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

            sentiment_map = {"positive": 1.0, "negative": -1.0, "neutral": 0.0, "mixed": 0.0}
            sentiment_scores.append(sentiment_map.get(sentiment, 0.0))

        sentiment_variance = statistics.variance(sentiment_scores) if len(sentiment_scores) > 1 else 0.0

        # 3. Intensity variance
        intensity_scores = []
        for message in messages:
            metadata = message.metadata or {}
            intensity = metadata.get("intensity", 5.0)

            # Try translation metadata
            translations = self.translation_repo.get_by_original_message(message.id)
            if translations:
                trans_metadata = translations[-1].translation_metadata or {}
                emotional_translation = trans_metadata.get("emotional_translation", {})
                if emotional_translation:
                    intensity = emotional_translation.get("intensity", intensity)

            # Normalize to 0-10 scale
            if isinstance(intensity, (int, float)):
                if intensity > 10:
                    intensity = intensity / 10.0 * 10
                intensity_scores.append(float(intensity))
            else:
                intensity_scores.append(5.0)

        intensity_variance = statistics.variance(intensity_scores) if len(intensity_scores) > 1 else 0.0

        # 4. Confidence score variance (from translations)
        confidence_scores = []
        for message in messages:
            translations = self.translation_repo.get_by_original_message(message.id)
            if translations:
                trans_metadata = translations[-1].translation_metadata or {}
                confidence = trans_metadata.get("confidence_score", 0.8)
                confidence_scores.append(confidence)

        confidence_variance = statistics.variance(confidence_scores) if len(confidence_scores) > 1 else 0.0

        # Calculate stability score (inverse of variance, normalized)
        # Lower variance = higher stability
        max_frequency_var = 100.0  # Estimated max
        max_sentiment_var = 4.0  # -1 to 1 range, so max variance is 1.0
        max_intensity_var = 25.0  # 0-10 range, so max variance is 25
        max_confidence_var = 0.25  # 0-1 range, so max variance is 0.25

        frequency_stability = 1.0 - min(frequency_variance / max_frequency_var, 1.0)
        sentiment_stability = 1.0 - min(sentiment_variance / max_sentiment_var, 1.0)
        intensity_stability = 1.0 - min(intensity_variance / max_intensity_var, 1.0)
        confidence_stability = 1.0 - min(confidence_variance / max_confidence_var, 1.0)

        # Weighted average
        stability_score = (
            frequency_stability * 0.2
            + sentiment_stability * 0.3
            + intensity_stability * 0.3
            + confidence_stability * 0.2
        )

        return max(0.0, min(1.0, stability_score))

    def measure_volatility(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> dict:
        """Measure volatility in communication patterns.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Dictionary with volatility measurements
        """
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=10000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        messages = []
        for interaction in interactions:
            msgs = self.message_repo.get_by_interaction(interaction.id)
            messages.extend(msgs)

        # Calculate response time volatility
        response_times = []
        for i in range(1, len(interactions)):
            prev_time = interactions[i - 1].created_at
            curr_time = interactions[i].created_at
            time_diff = (curr_time.replace(tzinfo=None) - prev_time.replace(tzinfo=None)).total_seconds() / 3600  # Hours
            response_times.append(time_diff)

        response_time_variance = statistics.variance(response_times) if len(response_times) > 1 else 0.0

        # Calculate sentiment volatility
        sentiment_scores = []
        for message in messages:
            metadata = message.metadata or {}
            sentiment = metadata.get("sentiment", "neutral")
            sentiment_map = {"positive": 1.0, "negative": -1.0, "neutral": 0.0, "mixed": 0.0}
            sentiment_scores.append(sentiment_map.get(sentiment, 0.0))

        sentiment_variance = statistics.variance(sentiment_scores) if len(sentiment_scores) > 1 else 0.0

        # Calculate intensity volatility
        intensity_scores = []
        for message in messages:
            metadata = message.metadata or {}
            intensity = metadata.get("intensity", 5.0)
            if isinstance(intensity, (int, float)):
                if intensity > 10:
                    intensity = intensity / 10.0 * 10
                intensity_scores.append(float(intensity))
            else:
                intensity_scores.append(5.0)

        intensity_variance = statistics.variance(intensity_scores) if len(intensity_scores) > 1 else 0.0

        # Calculate overall volatility index
        volatility_index = (
            min(response_time_variance / 1000.0, 1.0) * 0.3
            + min(sentiment_variance / 4.0, 1.0) * 0.35
            + min(intensity_variance / 25.0, 1.0) * 0.35
        )

        return {
            "relationship_id": str(relationship_id),
            "volatility_index": volatility_index,
            "response_time_variance": response_time_variance,
            "sentiment_variance": sentiment_variance,
            "intensity_variance": intensity_variance,
        }

    def detect_volatility_peaks(
        self,
        relationship_id: UUID,
        period_days: int = 30,
        threshold: float = 0.7,
    ) -> list[dict]:
        """Identify periods of high volatility.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days
            threshold: Volatility threshold

        Returns:
            List of detected volatility peaks
        """
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=10000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        if len(interactions) < 7:
            return []

        # Calculate volatility in sliding windows
        window_size = 7  # days
        peaks = []

        # Group interactions by day
        interactions_by_day = {}
        for interaction in interactions:
            date_key = interaction.created_at.date()
            if date_key not in interactions_by_day:
                interactions_by_day[date_key] = []
            interactions_by_day[date_key].append(interaction)

        # Calculate volatility for each window
        sorted_dates = sorted(interactions_by_day.keys())
        for i in range(len(sorted_dates) - window_size + 1):
            window_dates = sorted_dates[i : i + window_size]
            window_interactions = [
                inter for date in window_dates for inter in interactions_by_day[date]
            ]

            # Get messages for window
            window_messages = []
            for interaction in window_interactions:
                msgs = self.message_repo.get_by_interaction(interaction.id)
                window_messages.extend(msgs)

            # Calculate volatility for this window
            if window_messages:
                sentiment_scores = []
                for message in window_messages:
                    metadata = message.metadata or {}
                    sentiment = metadata.get("sentiment", "neutral")
                    sentiment_map = {"positive": 1.0, "negative": -1.0, "neutral": 0.0, "mixed": 0.0}
                    sentiment_scores.append(sentiment_map.get(sentiment, 0.0))

                if len(sentiment_scores) > 1:
                    window_variance = statistics.variance(sentiment_scores)
                    volatility = min(window_variance / 4.0, 1.0)

                    if volatility >= threshold:
                        peaks.append(
                            {
                                "period_start": datetime.combine(window_dates[0], datetime.min.time()).isoformat(),
                                "period_end": datetime.combine(window_dates[-1], datetime.max.time()).isoformat(),
                                "volatility": volatility,
                                "interaction_count": len(window_interactions),
                            }
                        )

        return peaks

