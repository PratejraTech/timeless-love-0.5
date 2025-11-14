"""Derived memory services for themes, topics, recurring intentions, unresolved issues, and emotional trajectory."""

from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID

from pydantic import BaseModel
from sqlalchemy.orm import Session

from ...models.schemas import Interaction, MessageOriginal
from ...repositories import InteractionRepository, MessageOriginalRepository, RelationshipRepository
from ..translation import LLMClient
from .embedding_service import EmbeddingService
from .semantic_indexer import SemanticIndexer


class ThemeExtractionOutput(BaseModel):
    """Structured output for theme extraction."""

    themes: list[str]
    topics: list[str]
    summary: str


class DerivedMemory:
    """Derived memory service for themes, topics, intentions, issues, and emotional trajectory."""

    def __init__(
        self,
        db: Session,
        llm_client: Optional[LLMClient] = None,
        embedding_service: Optional[EmbeddingService] = None,
    ):
        """Initialize derived memory service.

        Args:
            db: Database session
            llm_client: LLM client (created if None)
            embedding_service: Embedding service (created if None)
        """
        self.db = db
        self.llm_client = llm_client or LLMClient()
        self.interaction_repo = InteractionRepository(db)
        self.message_repo = MessageOriginalRepository(db)
        self.relationship_repo = RelationshipRepository(db)
        self.embedding_service = embedding_service or EmbeddingService(db)
        self.semantic_indexer = SemanticIndexer(db, self.embedding_service)

    def extract_themes(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> list[str]:
        """Extract recurring themes from messages using LLM.

        Args:
            relationship_id: Relationship ID
            period_days: Number of days to analyze

        Returns:
            List of extracted themes
        """
        # Get messages in period
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=1000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        messages = []
        for interaction in interactions:
            msgs = self.message_repo.get_by_interaction(interaction.id)
            messages.extend(msgs)

        if not messages:
            return []

        # Combine message content
        content = "\n".join([m.content[:500] for m in messages[:50]])  # Limit for LLM context

        # Use LLM to extract themes
        system_prompt = """You are a theme extraction system. Extract recurring themes from relationship communications.
Return a JSON object with themes (list of strings) and summary (string)."""

        prompt = f"""Extract recurring themes from the following relationship communications:

{content}

Return a JSON object with:
- themes: list of 5-10 recurring themes (short phrases)
- summary: brief summary of overall communication patterns"""

        try:
            response = self.llm_client.generate_text(
                prompt=prompt, system_prompt=system_prompt
            )
            # Parse response (simplified - would use structured output in full implementation)
            # For now, extract themes from response
            lines = [line.strip() for line in response.strip().split("\n") if line.strip()]
            themes = [
                line.split(". ", 1)[-1] if ". " in line else line
                for line in lines
                if not line.startswith("{") and not line.startswith("}")
            ]
            return themes[:10]  # Limit to 10 themes
        except Exception:
            return []

    def extract_topics(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> list[str]:
        """Extract topics using semantic similarity and clustering.

        Args:
            relationship_id: Relationship ID
            period_days: Number of days to analyze

        Returns:
            List of extracted topics
        """
        # Get messages in period
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=1000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        messages = []
        for interaction in interactions:
            msgs = self.message_repo.get_by_interaction(interaction.id)
            messages.extend(msgs)

        if not messages:
            return []

        # Use semantic similarity to cluster messages by topic
        # Generate embeddings for all messages
        message_embeddings = {}
        for message in messages[:100]:  # Limit for performance
            try:
                embedding = self.embedding_service.generate_embedding(message.content)
                message_embeddings[str(message.id)] = {
                    "message": message,
                    "embedding": embedding,
                }
            except Exception:
                continue

        # Cluster by similarity
        clusters = self._cluster_by_similarity(message_embeddings, threshold=0.8)

        # Extract topics from clusters
        topics = []
        for cluster in clusters[:10]:  # Limit to top 10 topics
            cluster_messages = [msg_data["message"] for msg_data in cluster]
            if cluster_messages:
                # Use first message as representative for topic
                topic = cluster_messages[0].content[:100]
                topics.append(topic)

        return topics

    def get_theme_history(
        self,
        relationship_id: UUID,
        period_days: int = 90,
    ) -> dict:
        """Track theme evolution over time.

        Args:
            relationship_id: Relationship ID
            period_days: Number of days to analyze

        Returns:
            Dictionary with theme history
        """
        # Get themes for different periods
        periods = [
            (period_days // 3 * 2, period_days),
            (period_days // 3, period_days // 3 * 2),
            (0, period_days // 3),
        ]

        theme_history = {}
        for start_days, end_days in periods:
            # Get messages in period
            start_date = datetime.utcnow() - timedelta(days=end_days)
            end_date = datetime.utcnow() - timedelta(days=start_days)

            interactions = self.interaction_repo.get_by_relationship(
                relationship_id, skip=0, limit=1000
            )
            period_interactions = [
                i
                for i in interactions
                if start_date <= i.created_at.replace(tzinfo=None) <= end_date
            ]

            if period_interactions:
                themes = self.extract_themes(relationship_id, period_days=end_days - start_days)
                theme_history[f"{start_days}-{end_days}_days"] = themes

        return {
            "relationship_id": str(relationship_id),
            "theme_history": theme_history,
        }

    def detect_recurring_intentions(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> list[dict]:
        """Identify intentions that appear multiple times.

        Args:
            relationship_id: Relationship ID
            period_days: Number of days to analyze

        Returns:
            List of recurring intentions with frequency
        """
        # Get messages in period
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=1000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        messages = []
        for interaction in interactions:
            msgs = self.message_repo.get_by_interaction(interaction.id)
            messages.extend(msgs)

        # Extract intentions from message metadata
        intention_counts = {}
        for message in messages:
            metadata = message.metadata or {}
            if "intents" in metadata:
                intents = metadata.get("intents", {}).get("goals", [])
                for intent in intents:
                    intention_counts[intent] = intention_counts.get(intent, 0) + 1
            elif "preserved_points" in metadata:
                # Try to infer intention from preserved points
                preserved_points = metadata.get("preserved_points", [])
                for point in preserved_points:
                    # Simple keyword-based intent detection
                    point_lower = point.lower()
                    if "thank" in point_lower or "grateful" in point_lower:
                        intention_counts["express_gratitude"] = intention_counts.get("express_gratitude", 0) + 1
                    elif "question" in point_lower or "ask" in point_lower:
                        intention_counts["ask_question"] = intention_counts.get("ask_question", 0) + 1
                    elif "worry" in point_lower or "concern" in point_lower:
                        intention_counts["express_concern"] = intention_counts.get("express_concern", 0) + 1

        # Filter for recurring intentions (appears 2+ times)
        recurring = [
            {"intention": intent, "frequency": count}
            for intent, count in intention_counts.items()
            if count >= 2
        ]

        # Sort by frequency
        recurring.sort(key=lambda x: x["frequency"], reverse=True)

        return recurring

    def track_intention_frequency(
        self,
        relationship_id: UUID,
        intention: str,
        period_days: int = 30,
    ) -> dict:
        """Track how often a specific intention appears.

        Args:
            relationship_id: Relationship ID
            intention: Intention to track
            period_days: Number of days to analyze

        Returns:
            Dictionary with intention frequency data
        """
        recurring = self.detect_recurring_intentions(relationship_id, period_days)
        intention_data = next((i for i in recurring if i["intention"] == intention), None)

        return {
            "relationship_id": str(relationship_id),
            "intention": intention,
            "frequency": intention_data["frequency"] if intention_data else 0,
            "period_days": period_days,
        }

    def get_unresolved_intentions(
        self,
        relationship_id: UUID,
        period_days: int = 90,
    ) -> list[str]:
        """Identify intentions that haven't been addressed.

        Args:
            relationship_id: Relationship ID
            period_days: Number of days to analyze

        Returns:
            List of unresolved intentions
        """
        # Get recurring intentions
        recurring = self.detect_recurring_intentions(relationship_id, period_days)

        # Get recent interactions to check if intentions were addressed
        recent_interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=100
        )

        # Simple heuristic: if an intention appears in older messages but not in recent ones,
        # and it's a question or concern, it might be unresolved
        unresolved = []
        for intent_data in recurring:
            intention = intent_data["intention"]
            if "question" in intention.lower() or "concern" in intention.lower():
                # Check if this intention appears in recent messages
                recent_cutoff = datetime.utcnow() - timedelta(days=7)
                recent_messages = []
                for interaction in recent_interactions:
                    if interaction.created_at.replace(tzinfo=None) >= recent_cutoff:
                        messages = self.message_repo.get_by_interaction(interaction.id)
                        recent_messages.extend(messages)

                # Check if intention is addressed in recent messages
                addressed = False
                for message in recent_messages:
                    metadata = message.metadata or {}
                    if "intents" in metadata:
                        intents = metadata.get("intents", {}).get("goals", [])
                        if intention in intents or any(
                            intention.lower() in i.lower() for i in intents
                        ):
                            addressed = True
                            break

                if not addressed:
                    unresolved.append(intention)

        return unresolved

    def identify_issues(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> list[dict]:
        """Extract issues/problems mentioned in messages.

        Args:
            relationship_id: Relationship ID
            period_days: Number of days to analyze

        Returns:
            List of identified issues
        """
        # Get messages in period
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=1000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        messages = []
        for interaction in interactions:
            msgs = self.message_repo.get_by_interaction(interaction.id)
            messages.extend(msgs)

        if not messages:
            return []

        # Use LLM to identify issues
        content = "\n".join([m.content[:300] for m in messages[:30]])

        system_prompt = """You are an issue detection system. Identify problems, concerns, or unresolved issues mentioned in relationship communications.
Return a list of issues (short descriptions)."""

        prompt = f"""Identify issues or problems mentioned in the following relationship communications:

{content}

Return a list of 3-7 issues or concerns mentioned (short phrases)."""

        try:
            response = self.llm_client.generate_text(
                prompt=prompt, system_prompt=system_prompt
            )
            # Parse response
            issues = [
                line.strip().split(". ", 1)[-1] if ". " in line else line.strip()
                for line in response.strip().split("\n")
                if line.strip() and not line.startswith("{") and not line.startswith("}")
            ]
            return [{"issue": issue, "detected_at": datetime.utcnow().isoformat()} for issue in issues[:7]]
        except Exception:
            return []

    def track_issue_status(
        self,
        relationship_id: UUID,
        issue: str,
    ) -> dict:
        """Track whether an issue is resolved or recurring.

        Args:
            relationship_id: Relationship ID
            issue: Issue to track

        Returns:
            Dictionary with issue status
        """
        # Check if issue appears in recent messages
        recent_cutoff = datetime.utcnow() - timedelta(days=7)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=100
        )
        recent_interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= recent_cutoff
        ]

        # Check if issue is mentioned in recent messages
        mentioned_recently = False
        for interaction in recent_interactions:
            messages = self.message_repo.get_by_interaction(interaction.id)
            for message in messages:
                if issue.lower() in message.content.lower():
                    mentioned_recently = True
                    break
            if mentioned_recently:
                break

        return {
            "relationship_id": str(relationship_id),
            "issue": issue,
            "status": "active" if mentioned_recently else "resolved",
            "last_mentioned": datetime.utcnow().isoformat() if mentioned_recently else None,
        }

    def get_active_issues(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> list[str]:
        """Get list of currently unresolved issues.

        Args:
            relationship_id: Relationship ID
            period_days: Number of days to analyze

        Returns:
            List of active issues
        """
        issues = self.identify_issues(relationship_id, period_days)
        active = []

        for issue_data in issues:
            issue = issue_data["issue"]
            status = self.track_issue_status(relationship_id, issue)
            if status["status"] == "active":
                active.append(issue)

        return active

    def detect_issue_patterns(
        self,
        relationship_id: UUID,
        period_days: int = 90,
    ) -> list[dict]:
        """Identify patterns in issue recurrence.

        Args:
            relationship_id: Relationship ID
            period_days: Number of days to analyze

        Returns:
            List of issue patterns
        """
        # Get issues over time
        periods = [
            (period_days // 3 * 2, period_days),
            (period_days // 3, period_days // 3 * 2),
            (0, period_days // 3),
        ]

        issue_patterns = {}
        for start_days, end_days in periods:
            issues = self.identify_issues(relationship_id, period_days=end_days - start_days)
            issue_patterns[f"{start_days}-{end_days}_days"] = [i["issue"] for i in issues]

        # Find recurring issues
        all_issues = []
        for period_issues in issue_patterns.values():
            all_issues.extend(period_issues)

        issue_counts = {}
        for issue in all_issues:
            issue_counts[issue] = issue_counts.get(issue, 0) + 1

        recurring_patterns = [
            {"issue": issue, "frequency": count, "pattern": "recurring" if count >= 2 else "one_time"}
            for issue, count in issue_counts.items()
        ]

        return recurring_patterns

    def calculate_emotional_trajectory(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> dict:
        """Track emotional path over time.

        Args:
            relationship_id: Relationship ID
            period_days: Number of days to analyze

        Returns:
            Dictionary with emotional trajectory
        """
        # Get messages in period
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=1000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        # Sort by time
        interactions.sort(key=lambda i: i.created_at)

        # Extract emotional markers from messages
        trajectory_points = []
        for interaction in interactions:
            messages = self.message_repo.get_by_interaction(interaction.id)
            for message in messages:
                metadata = message.metadata or {}
                emotional_data = {
                    "timestamp": message.created_at.isoformat(),
                    "sentiment": metadata.get("sentiment", "neutral"),
                    "intensity": metadata.get("intensity", 5),
                    "confidence": metadata.get("confidence_score", 0.8),
                }
                trajectory_points.append(emotional_data)

        # Calculate trajectory summary
        if not trajectory_points:
            return {
                "relationship_id": str(relationship_id),
                "trajectory_points": [],
                "trajectory_trend": "stable",
                "average_sentiment": "neutral",
                "average_intensity": 5.0,
            }

        # Calculate averages
        sentiments = [p["sentiment"] for p in trajectory_points]
        intensities = [p["intensity"] for p in trajectory_points if isinstance(p["intensity"], (int, float))]

        # Determine trend
        if len(trajectory_points) >= 2:
            first_half = trajectory_points[: len(trajectory_points) // 2]
            second_half = trajectory_points[len(trajectory_points) // 2 :]

            first_avg_intensity = sum(p.get("intensity", 5) for p in first_half) / len(first_half)
            second_avg_intensity = sum(p.get("intensity", 5) for p in second_half) / len(second_half)

            if second_avg_intensity > first_avg_intensity * 1.2:
                trend = "increasing"
            elif second_avg_intensity < first_avg_intensity * 0.8:
                trend = "decreasing"
            else:
                trend = "stable"
        else:
            trend = "stable"

        return {
            "relationship_id": str(relationship_id),
            "trajectory_points": trajectory_points,
            "trajectory_trend": trend,
            "average_sentiment": self._most_common(sentiments),
            "average_intensity": sum(intensities) / len(intensities) if intensities else 5.0,
        }

    def detect_emotional_shifts(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> list[dict]:
        """Identify significant emotional changes.

        Args:
            relationship_id: Relationship ID
            period_days: Number of days to analyze

        Returns:
            List of detected emotional shifts
        """
        trajectory = self.calculate_emotional_trajectory(relationship_id, period_days)
        trajectory_points = trajectory.get("trajectory_points", [])

        if len(trajectory_points) < 2:
            return []

        shifts = []
        for i in range(1, len(trajectory_points)):
            prev = trajectory_points[i - 1]
            curr = trajectory_points[i]

            prev_intensity = prev.get("intensity", 5)
            curr_intensity = curr.get("intensity", 5)

            # Detect significant intensity change
            if abs(curr_intensity - prev_intensity) >= 3:
                shifts.append(
                    {
                        "shift_type": "intensity_change",
                        "previous_intensity": prev_intensity,
                        "current_intensity": curr_intensity,
                        "timestamp": curr["timestamp"],
                        "magnitude": abs(curr_intensity - prev_intensity),
                    }
                )

            # Detect sentiment change
            if prev.get("sentiment") != curr.get("sentiment"):
                shifts.append(
                    {
                        "shift_type": "sentiment_change",
                        "previous_sentiment": prev.get("sentiment"),
                        "current_sentiment": curr.get("sentiment"),
                        "timestamp": curr["timestamp"],
                    }
                )

        return shifts

    def get_emotional_timeline(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> dict:
        """Generate timeline of emotional states.

        Args:
            relationship_id: Relationship ID
            period_days: Number of days to analyze

        Returns:
            Dictionary with emotional timeline
        """
        trajectory = self.calculate_emotional_trajectory(relationship_id, period_days)
        shifts = self.detect_emotional_shifts(relationship_id, period_days)

        return {
            "relationship_id": str(relationship_id),
            "trajectory": trajectory,
            "shifts": shifts,
            "period_days": period_days,
        }

    def _cluster_by_similarity(
        self,
        message_embeddings: dict,
        threshold: float = 0.8,
    ) -> list[list]:
        """Cluster messages by embedding similarity.

        Args:
            message_embeddings: Dictionary mapping message_id to {message, embedding}
            threshold: Similarity threshold for clustering

        Returns:
            List of clusters (each cluster is a list of message data)
        """
        # Simple clustering using cosine similarity
        clusters = []
        processed = set()

        for msg_id, msg_data in message_embeddings.items():
            if msg_id in processed:
                continue

            cluster = [msg_data]
            processed.add(msg_id)

            # Find similar messages
            for other_id, other_data in message_embeddings.items():
                if other_id in processed or other_id == msg_id:
                    continue

                similarity = self._cosine_similarity(
                    msg_data["embedding"], other_data["embedding"]
                )
                if similarity >= threshold:
                    cluster.append(other_data)
                    processed.add(other_id)

            clusters.append(cluster)

        return clusters

    def _cosine_similarity(self, vec1: list[float], vec2: list[float]) -> float:
        """Calculate cosine similarity between two vectors.

        Args:
            vec1: First vector
            vec2: Second vector

        Returns:
            Cosine similarity score (0-1)
        """
        import math

        if len(vec1) != len(vec2):
            return 0.0

        dot_product = sum(a * b for a, b in zip(vec1, vec2))
        magnitude1 = math.sqrt(sum(a * a for a in vec1))
        magnitude2 = math.sqrt(sum(a * a for a in vec2))

        if magnitude1 == 0 or magnitude2 == 0:
            return 0.0

        return dot_product / (magnitude1 * magnitude2)

    def _most_common(self, items: list) -> str:
        """Get most common item from list.

        Args:
            items: List of items

        Returns:
            Most common item
        """
        if not items:
            return "neutral"

        counts = {}
        for item in items:
            counts[item] = counts.get(item, 0) + 1

        return max(counts.items(), key=lambda x: x[1])[0]

