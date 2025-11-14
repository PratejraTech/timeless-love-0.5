"""Detect intensity spikes."""

from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...repositories import (
    InteractionRepository,
    MessageOriginalRepository,
    MessageTranslationRepository,
)


class IntensityAnalyzer:
    """Analyzes emotional intensity in communications."""

    def __init__(self, db: Session):
        """Initialize intensity analyzer.

        Args:
            db: Database session
        """
        self.db = db
        self.message_repo = MessageOriginalRepository(db)
        self.translation_repo = MessageTranslationRepository(db)
        self.interaction_repo = InteractionRepository(db)

    def analyze_intensity(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> dict:
        """Analyze intensity over time.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Dictionary with intensity analysis
        """
        curve = self.calculate_intensity_curve(relationship_id, period_days)
        peaks = self.get_intensity_peaks(relationship_id, period_days)

        return {
            "relationship_id": str(relationship_id),
            "intensity_curve": curve,
            "average_intensity": sum(p.get("intensity", 5.0) for p in curve) / len(curve) if curve else 5.0,
            "peaks": peaks,
        }

    def calculate_intensity_curve(
        self,
        relationship_id: UUID,
        period_days: int = 30,
        granularity: str = "daily",
    ) -> list[dict]:
        """Generate time-series intensity data.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days
            granularity: Granularity ("daily", "weekly", "per_message")

        Returns:
            List of intensity data points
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

        # Extract intensity from message metadata or translation metadata
        intensity_points = []
        for message in all_messages:
            # Try to get intensity from message metadata
            metadata = message.metadata or {}
            intensity = metadata.get("intensity", 5)

            # Try to get from translation metadata if available
            translations = self.translation_repo.get_by_original_message(message.id)
            if translations:
                trans_metadata = translations[-1].translation_metadata or {}
                emotional_translation = trans_metadata.get("emotional_translation", {})
                if emotional_translation:
                    intensity = emotional_translation.get("intensity", intensity)

            # Normalize to 0-10 scale if needed
            if isinstance(intensity, (int, float)) and intensity > 10:
                intensity = intensity / 10.0 * 10

            intensity_points.append(
                {
                    "timestamp": message.created_at.isoformat(),
                    "intensity": float(intensity) if isinstance(intensity, (int, float)) else 5.0,
                    "message_id": str(message.id),
                }
            )

        # Aggregate by granularity
        if granularity == "daily":
            return self._aggregate_daily_intensity(intensity_points)
        elif granularity == "weekly":
            return self._aggregate_weekly_intensity(intensity_points)
        else:
            return intensity_points

    def get_intensity_peaks(
        self,
        relationship_id: UUID,
        period_days: int = 30,
        threshold: float = 7.0,
    ) -> list[dict]:
        """Identify intensity peaks and valleys.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days
            threshold: Intensity threshold for peak detection

        Returns:
            List of intensity peaks and valleys
        """
        curve = self.calculate_intensity_curve(relationship_id, period_days, granularity="per_message")

        if len(curve) < 2:
            return []

        # Calculate average intensity
        avg_intensity = sum(p.get("intensity", 5.0) for p in curve) / len(curve) if curve else 5.0

        peaks = []
        for i in range(1, len(curve) - 1):
            prev_intensity = curve[i - 1].get("intensity", 5.0)
            curr_intensity = curve[i].get("intensity", 5.0)
            next_intensity = curve[i + 1].get("intensity", 5.0)

            # Detect peaks (local maximum)
            if curr_intensity > prev_intensity and curr_intensity > next_intensity:
                if curr_intensity >= threshold:
                    peaks.append(
                        {
                            "type": "peak",
                            "timestamp": curve[i]["timestamp"],
                            "intensity": curr_intensity,
                            "magnitude": curr_intensity - avg_intensity,
                        }
                    )
            # Detect valleys (local minimum)
            elif curr_intensity < prev_intensity and curr_intensity < next_intensity:
                if curr_intensity <= avg_intensity * 0.6:
                    peaks.append(
                        {
                            "type": "valley",
                            "timestamp": curve[i]["timestamp"],
                            "intensity": curr_intensity,
                            "magnitude": avg_intensity - curr_intensity,
                        }
                    )

        return peaks

    def detect_intensity_spikes(
        self, relationship_id: UUID, threshold: float = 0.8
    ) -> list[dict]:
        """Detect intensity spikes in messages.

        Args:
            relationship_id: Relationship ID
            threshold: Intensity threshold for spike detection (0-10 scale)

        Returns:
            List of detected spikes
        """
        peaks = self.get_intensity_peaks(relationship_id, period_days=30, threshold=threshold * 10)
        return [p for p in peaks if p["type"] == "peak"]

    def calculate_average_intensity(
        self, relationship_id: UUID, limit: int = 50, period_days: int = 30
    ) -> float:
        """Calculate average intensity.

        Args:
            relationship_id: Relationship ID
            limit: Number of messages to analyze
            period_days: Period in days

        Returns:
            Average intensity (0.0-10.0)
        """
        curve = self.calculate_intensity_curve(relationship_id, period_days, granularity="per_message")
        if not curve:
            return 5.0

        intensities = [p.get("intensity", 5.0) for p in curve[:limit]]
        return sum(intensities) / len(intensities) if intensities else 5.0

    def _aggregate_daily_intensity(self, intensity_points: list[dict]) -> list[dict]:
        """Aggregate intensity points by day.

        Args:
            intensity_points: List of intensity points

        Returns:
            Aggregated daily intensity points
        """
        daily_intensities = {}
        for point in intensity_points:
            timestamp = datetime.fromisoformat(point["timestamp"].replace("Z", "+00:00"))
            date_key = timestamp.date()

            if date_key not in daily_intensities:
                daily_intensities[date_key] = []

            daily_intensities[date_key].append(point["intensity"])

        # Calculate daily average
        aggregated = []
        for date_key, intensities in sorted(daily_intensities.items()):
            avg_intensity = sum(intensities) / len(intensities) if intensities else 5.0

            aggregated.append(
                {
                    "timestamp": datetime.combine(date_key, datetime.min.time()).isoformat(),
                    "intensity": avg_intensity,
                    "message_count": len(intensities),
                }
            )

        return aggregated

    def _aggregate_weekly_intensity(self, intensity_points: list[dict]) -> list[dict]:
        """Aggregate intensity points by week.

        Args:
            intensity_points: List of intensity points

        Returns:
            Aggregated weekly intensity points
        """
        weekly_intensities = {}
        for point in intensity_points:
            timestamp = datetime.fromisoformat(point["timestamp"].replace("Z", "+00:00"))
            year, week, _ = timestamp.date().isocalendar()
            week_key = f"{year}-W{week:02d}"

            if week_key not in weekly_intensities:
                weekly_intensities[week_key] = []

            weekly_intensities[week_key].append(point["intensity"])

        # Calculate weekly average
        aggregated = []
        for week_key, intensities in sorted(weekly_intensities.items()):
            avg_intensity = sum(intensities) / len(intensities) if intensities else 5.0

            aggregated.append(
                {
                    "timestamp": week_key,
                    "intensity": avg_intensity,
                    "message_count": len(intensities),
                }
            )

        return aggregated

