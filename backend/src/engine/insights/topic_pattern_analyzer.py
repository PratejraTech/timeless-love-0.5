"""Topic pattern and recurrence analysis."""

from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...repositories import (
    InteractionRepository,
    MessageOriginalRepository,
    MessageTranslationRepository,
)
from ..memory.derived_memory import DerivedMemory
from ..memory.semantic_indexer import SemanticIndexer


class TopicPatternAnalyzer:
    """Analyzes topic recurrence and patterns."""

    def __init__(self, db: Session):
        """Initialize topic pattern analyzer.

        Args:
            db: Database session
        """
        self.db = db
        self.interaction_repo = InteractionRepository(db)
        self.message_repo = MessageOriginalRepository(db)
        self.translation_repo = MessageTranslationRepository(db)
        self.derived_memory = DerivedMemory(db)
        self.semantic_indexer = SemanticIndexer(db)

    def extract_topics(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> list[str]:
        """Extract topics from messages.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            List of extracted topics
        """
        # Use derived memory to extract topics
        topics = self.derived_memory.extract_topics(relationship_id, period_days)
        return topics

    def calculate_topic_recurrence(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> dict:
        """Measure how often topics recur.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Dictionary with topic recurrence metrics
        """
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=10000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        # Get messages
        messages = []
        for interaction in interactions:
            msgs = self.message_repo.get_by_interaction(interaction.id)
            messages.extend(msgs)

        # Extract topics from messages using semantic similarity
        # Group messages by semantic similarity (similar topics)
        topic_groups = {}
        topic_counts = {}

        for message in messages[:200]:  # Limit for performance
            # Extract topic from message content or metadata
            metadata = message.metadata or {}
            domain_context = metadata.get("domain_context", {})

            # Try to get distilled meaning from translation
            translations = self.translation_repo.get_by_original_message(message.id)
            if translations:
                trans_metadata = translations[-1].translation_metadata or {}
                distilled_meaning = trans_metadata.get("distilled_meaning")
                if distilled_meaning:
                    # Use distilled meaning as topic identifier
                    topic_key = distilled_meaning[:100].lower()  # Use first 100 chars as topic key
                    topic_counts[topic_key] = topic_counts.get(topic_key, 0) + 1

                    if topic_key not in topic_groups:
                        topic_groups[topic_key] = []
                    topic_groups[topic_key].append(
                        {
                            "message_id": str(message.id),
                            "timestamp": message.created_at.isoformat(),
                        }
                    )

        # Calculate recurrence metrics
        recurrence_metrics = []
        for topic_key, count in sorted(topic_counts.items(), key=lambda x: x[1], reverse=True):
            recurrence_metrics.append(
                {
                    "topic": topic_key,
                    "occurrence_count": count,
                    "frequency": count / period_days if period_days > 0 else 0.0,
                    "messages": topic_groups[topic_key],
                }
            )

        return {
            "relationship_id": str(relationship_id),
            "topic_recurrence": recurrence_metrics,
            "unique_topics": len(topic_counts),
            "total_topic_occurrences": sum(topic_counts.values()),
        }

    def track_topic_evolution(
        self,
        relationship_id: UUID,
        period_days: int = 90,
    ) -> dict:
        """Track how topics evolve over time.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Dictionary with topic evolution tracking
        """
        # Analyze topics in different time periods
        periods = [
            (period_days // 3 * 2, period_days, "recent"),
            (period_days // 3, period_days // 3 * 2, "middle"),
            (0, period_days // 3, "early"),
        ]

        evolution = {}
        for start_days, end_days, period_name in periods:
            recurrence = self.calculate_topic_recurrence(
                relationship_id, period_days=end_days - start_days
            )
            evolution[period_name] = {
                "topics": recurrence.get("topic_recurrence", [])[:10],  # Top 10 topics
                "unique_topics": recurrence.get("unique_topics", 0),
            }

        # Compare topics across periods
        topic_overlap = {}
        if "recent" in evolution and "early" in evolution:
            recent_topics = {t["topic"] for t in evolution["recent"].get("topics", [])}
            early_topics = {t["topic"] for t in evolution["early"].get("topics", [])}

            # Find topics that persist across periods
            persistent_topics = recent_topics & early_topics
            new_topics = recent_topics - early_topics
            dropped_topics = early_topics - recent_topics

            topic_overlap = {
                "persistent_topics": list(persistent_topics),
                "new_topics": list(new_topics),
                "dropped_topics": list(dropped_topics),
            }

        return {
            "relationship_id": str(relationship_id),
            "evolution_by_period": evolution,
            "topic_overlap": topic_overlap,
        }

    def identify_hot_topics(
        self,
        relationship_id: UUID,
        period_days: int = 30,
        threshold: int = 3,
    ) -> list[dict]:
        """Identify frequently discussed topics.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days
            threshold: Minimum occurrence count

        Returns:
            List of hot topics
        """
        recurrence = self.calculate_topic_recurrence(relationship_id, period_days)
        topic_recurrence = recurrence.get("topic_recurrence", [])

        # Filter by threshold
        hot_topics = [
            topic_data
            for topic_data in topic_recurrence
            if topic_data["occurrence_count"] >= threshold
        ]

        # Sort by frequency
        hot_topics.sort(key=lambda x: x["frequency"], reverse=True)

        return hot_topics

