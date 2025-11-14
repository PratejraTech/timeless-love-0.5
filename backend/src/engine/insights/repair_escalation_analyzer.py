"""Repair attempt and escalation pattern analysis."""

from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...repositories import (
    InteractionRepository,
    MessageOriginalRepository,
    MessageTranslationRepository,
)


class RepairEscalationAnalyzer:
    """Analyzes repair attempts and escalation patterns."""

    def __init__(self, db: Session):
        """Initialize repair/escalation analyzer.

        Args:
            db: Database session
        """
        self.db = db
        self.interaction_repo = InteractionRepository(db)
        self.message_repo = MessageOriginalRepository(db)
        self.translation_repo = MessageTranslationRepository(db)

    def detect_repair_attempts(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> list[dict]:
        """Identify messages that attempt to repair relationship.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            List of detected repair attempts
        """
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=10000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        repair_attempts = []

        for interaction in interactions:
            messages = self.message_repo.get_by_interaction(interaction.id)
            for message in messages:
                # Check message content and metadata for repair indicators
                is_repair = False

                # Check preserved points and content for repair keywords
                metadata = message.metadata or {}
                preserved_points = metadata.get("preserved_points", [])

                # Check translation metadata if available
                translations = self.translation_repo.get_by_original_message(message.id)
                if translations:
                    trans_metadata = translations[-1].translation_metadata or {}
                    preserved_key_points = trans_metadata.get("preserved_key_points", [])
                    preserved_points.extend(preserved_key_points)

                # Check for repair-related keywords in preserved points or content
                repair_keywords = [
                    "sorry",
                    "apologize",
                    "apology",
                    "forgive",
                    "reconcile",
                    "repair",
                    "make up",
                    "let's talk",
                    "work things out",
                ]

                content_lower = message.content.lower()
                for keyword in repair_keywords:
                    if keyword in content_lower:
                        is_repair = True
                        break

                # Check preserved points for repair intent
                for point in preserved_points:
                    if isinstance(point, str):
                        point_lower = point.lower()
                        for keyword in repair_keywords:
                            if keyword in point_lower:
                                is_repair = True
                                break
                    if is_repair:
                        break

                if is_repair:
                    repair_attempts.append(
                        {
                            "message_id": str(message.id),
                            "interaction_id": str(interaction.id),
                            "timestamp": message.created_at.isoformat(),
                            "from_role_id": str(interaction.from_role_profile_id),
                            "detected_at": datetime.utcnow().isoformat(),
                        }
                    )

        return repair_attempts

    def calculate_repair_frequency(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> dict:
        """Calculate frequency of repair attempts.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Dictionary with repair frequency metrics
        """
        repair_attempts = self.detect_repair_attempts(relationship_id, period_days)

        # Calculate frequency
        frequency = len(repair_attempts) / period_days if period_days > 0 else 0.0

        # Group by role
        role_counts = {}
        for attempt in repair_attempts:
            role_id = attempt.get("from_role_id")
            if role_id:
                role_counts[role_id] = role_counts.get(role_id, 0) + 1

        return {
            "relationship_id": str(relationship_id),
            "repair_attempt_count": len(repair_attempts),
            "frequency_per_day": frequency,
            "frequency_per_week": frequency * 7,
            "period_days": period_days,
            "role_distribution": role_counts,
        }

    def track_repair_effectiveness(
        self,
        relationship_id: UUID,
        period_days: int = 60,
    ) -> dict:
        """Track if repair attempts are successful.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days (longer period to assess effectiveness)

        Returns:
            Dictionary with repair effectiveness tracking
        """
        repair_attempts = self.detect_repair_attempts(relationship_id, period_days)

        # Analyze sentiment/communication after repair attempts
        effectiveness = []
        for attempt in repair_attempts:
            attempt_time = datetime.fromisoformat(attempt["timestamp"].replace("Z", "+00:00"))

            # Check interactions after repair attempt (within 7 days)
            follow_up_cutoff = attempt_time + timedelta(days=7)
            interactions = self.interaction_repo.get_by_relationship(
                relationship_id, skip=0, limit=1000
            )
            follow_up_interactions = [
                i
                for i in interactions
                if attempt_time <= i.created_at.replace(tzinfo=None) <= follow_up_cutoff
            ]

            # Analyze sentiment in follow-up messages
            follow_up_sentiments = []
            for interaction in follow_up_interactions:
                messages = self.message_repo.get_by_interaction(interaction.id)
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

                    follow_up_sentiments.append(sentiment)

            # Determine effectiveness (simplified: positive sentiment after repair = effective)
            positive_count = sum(1 for s in follow_up_sentiments if s == "positive")
            effectiveness_score = (
                positive_count / len(follow_up_sentiments) if follow_up_sentiments else 0.0
            )

            effectiveness.append(
                {
                    "repair_attempt_id": attempt["message_id"],
                    "timestamp": attempt["timestamp"],
                    "follow_up_messages": len(follow_up_sentiments),
                    "effectiveness_score": effectiveness_score,
                    "effective": effectiveness_score > 0.5,
                }
            )

        return {
            "relationship_id": str(relationship_id),
            "repair_attempts_tracked": len(repair_attempts),
            "effectiveness": effectiveness,
            "average_effectiveness": (
                sum(e["effectiveness_score"] for e in effectiveness) / len(effectiveness)
                if effectiveness
                else 0.0
            ),
        }

    def detect_escalations(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> list[dict]:
        """Identify escalation patterns in communication.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            List of detected escalations
        """
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=10000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        escalations = []

        # Check for escalation indicators
        for interaction in interactions:
            messages = self.message_repo.get_by_interaction(interaction.id)
            for message in messages:
                # Check translation metadata for escalation indicators
                translations = self.translation_repo.get_by_original_message(message.id)
                if translations:
                    trans_metadata = translations[-1].translation_metadata or {}
                    safety_aligned_tone = trans_metadata.get("safety_aligned_tone", "neutral")
                    transformation_notes = trans_metadata.get("transformation_notes", [])

                    # Check for escalation indicators
                    is_escalation = False
                    if safety_aligned_tone in ["aggressive", "confrontational", "hostile"]:
                        is_escalation = True

                    # Check transformation notes for escalation
                    for note in transformation_notes:
                        if isinstance(note, str):
                            note_lower = note.lower()
                            if any(
                                keyword in note_lower
                                for keyword in ["escalat", "conflict", "tension", "disagreement", "argument"]
                            ):
                                is_escalation = True
                                break

                    # Check message content for escalation keywords
                    if not is_escalation:
                        content_lower = message.content.lower()
                        escalation_keywords = [
                            "angry",
                            "furious",
                            "upset",
                            "argument",
                            "fight",
                            "conflict",
                            "disagree",
                            "disappointed",
                        ]
                        for keyword in escalation_keywords:
                            if keyword in content_lower:
                                is_escalation = True
                                break

                    if is_escalation:
                        escalations.append(
                            {
                                "message_id": str(message.id),
                                "interaction_id": str(interaction.id),
                                "timestamp": message.created_at.isoformat(),
                                "from_role_id": str(interaction.from_role_profile_id),
                                "tone": safety_aligned_tone,
                                "detected_at": datetime.utcnow().isoformat(),
                            }
                        )

        return escalations

    def analyze_escalation_triggers(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> dict:
        """Analyze what triggers escalations.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Dictionary with escalation trigger analysis
        """
        escalations = self.detect_escalations(relationship_id, period_days)

        # Analyze escalation patterns
        triggers = []
        for escalation in escalations:
            interaction_id = escalation.get("interaction_id")
            if interaction_id:
                # Get messages before escalation to identify triggers
                interaction = self.interaction_repo.get(
                    UUID(interaction_id)
                ) if interaction_id else None
                if interaction:
                    # Get previous interactions
                    prev_interactions = self.interaction_repo.get_by_relationship(
                        relationship_id, skip=0, limit=100
                    )
                    prev_interactions = [
                        i
                        for i in prev_interactions
                        if i.created_at.replace(tzinfo=None)
                        < interaction.created_at.replace(tzinfo=None)
                    ]
                    prev_interactions.sort(key=lambda i: i.created_at, reverse=True)

                    # Analyze previous messages for potential triggers
                    if prev_interactions:
                        trigger_analysis = {
                            "escalation_id": escalation["message_id"],
                            "preceding_message_count": len(prev_interactions),
                            "potential_triggers": [],
                        }

                        # Check for patterns in preceding messages
                        for prev_interaction in prev_interactions[:5]:  # Last 5 interactions
                            prev_messages = self.message_repo.get_by_interaction(prev_interaction.id)
                            for prev_message in prev_messages:
                                metadata = prev_message.metadata or {}
                                sentiment = metadata.get("sentiment", "neutral")
                                if sentiment in ["negative", "mixed"]:
                                    trigger_analysis["potential_triggers"].append(
                                        {
                                            "message_id": str(prev_message.id),
                                            "sentiment": sentiment,
                                            "timestamp": prev_message.created_at.isoformat(),
                                        }
                                    )

                        triggers.append(trigger_analysis)

        return {
            "relationship_id": str(relationship_id),
            "escalation_count": len(escalations),
            "trigger_analysis": triggers,
        }

    def track_escalation_resolution(
        self,
        relationship_id: UUID,
        period_days: int = 60,
    ) -> dict:
        """Track how escalations are resolved.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Dictionary with escalation resolution tracking
        """
        escalations = self.detect_escalations(relationship_id, period_days)

        resolutions = []
        for escalation in escalations:
            escalation_time = datetime.fromisoformat(escalation["timestamp"].replace("Z", "+00:00"))

            # Check interactions after escalation (within 14 days)
            follow_up_cutoff = escalation_time + timedelta(days=14)
            interactions = self.interaction_repo.get_by_relationship(
                relationship_id, skip=0, limit=1000
            )
            follow_up_interactions = [
                i
                for i in interactions
                if escalation_time <= i.created_at.replace(tzinfo=None) <= follow_up_cutoff
            ]

            # Check if repair attempts appear after escalation
            repair_attempts = self.detect_repair_attempts(relationship_id, period_days=14)
            repairs_after = [
                r
                for r in repair_attempts
                if escalation_time
                <= datetime.fromisoformat(r["timestamp"].replace("Z", "+00:00"))
                <= follow_up_cutoff
            ]

            # Check sentiment after escalation
            follow_up_sentiments = []
            for interaction in follow_up_interactions:
                messages = self.message_repo.get_by_interaction(interaction.id)
                for message in messages:
                    metadata = message.metadata or {}
                    sentiment = metadata.get("sentiment", "neutral")

                    translations = self.translation_repo.get_by_original_message(message.id)
                    if translations:
                        trans_metadata = translations[-1].translation_metadata or {}
                        emotional_translation = trans_metadata.get("emotional_translation", {})
                        if emotional_translation:
                            sentiment = emotional_translation.get("sentiment", sentiment)

                    follow_up_sentiments.append(sentiment)

            # Determine if resolved (positive sentiment or repair attempts after)
            resolved = False
            if repairs_after:
                resolved = True
            elif follow_up_sentiments:
                recent_sentiments = follow_up_sentiments[-5:] if len(follow_up_sentiments) > 5 else follow_up_sentiments
                positive_ratio = sum(1 for s in recent_sentiments if s == "positive") / len(recent_sentiments)
                resolved = positive_ratio > 0.6

            resolutions.append(
                {
                    "escalation_id": escalation["message_id"],
                    "timestamp": escalation["timestamp"],
                    "resolved": resolved,
                    "repair_attempts_after": len(repairs_after),
                    "follow_up_message_count": len(follow_up_sentiments),
                    "resolution_type": "repair" if repairs_after else ("sentiment_improvement" if resolved else "unresolved"),
                }
            )

        return {
            "relationship_id": str(relationship_id),
            "escalations_tracked": len(escalations),
            "resolutions": resolutions,
            "resolution_rate": (
                sum(1 for r in resolutions if r["resolved"]) / len(resolutions)
                if resolutions
                else 0.0
            ),
        }

