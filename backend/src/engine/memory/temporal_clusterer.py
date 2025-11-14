"""Temporal clustering service for grouping messages by time periods."""

from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...models.schemas import MessageOriginal
from ...repositories import InteractionRepository, MessageOriginalRepository
from ..translation import LLMClient


class TemporalClusterer:
    """Clusters messages by time periods and identifies cluster themes."""

    def __init__(self, db: Session, llm_client: Optional[LLMClient] = None):
        """Initialize temporal clusterer.

        Args:
            db: Database session
            llm_client: LLM client (created if None)
        """
        self.db = db
        self.interaction_repo = InteractionRepository(db)
        self.message_repo = MessageOriginalRepository(db)
        self.llm_client = llm_client or LLMClient()

    def cluster_by_time_periods(
        self,
        relationship_id: UUID,
        period_type: str = "daily",
        period_start: Optional[datetime] = None,
        period_end: Optional[datetime] = None,
    ) -> list[dict]:
        """Group messages into meaningful time clusters.

        Args:
            relationship_id: Relationship ID
            period_type: Type of period ("daily", "weekly", "monthly")
            period_start: Start of period (if None, uses default)
            period_end: End of period (if None, uses now)

        Returns:
            List of clusters with messages
        """
        # Get all interactions
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=10000
        )

        # Filter by date range if specified
        if period_start:
            interactions = [
                i for i in interactions if i.created_at.replace(tzinfo=None) >= period_start
            ]
        if period_end:
            interactions = [
                i for i in interactions if i.created_at.replace(tzinfo=None) <= period_end
            ]

        # Get messages
        all_messages = []
        for interaction in interactions:
            messages = self.message_repo.get_by_interaction(interaction.id)
            all_messages.extend(messages)

        # Sort by time
        all_messages.sort(key=lambda m: m.created_at)

        # Cluster by period type
        clusters = []
        if period_type == "daily":
            clusters = self._cluster_daily(all_messages)
        elif period_type == "weekly":
            clusters = self._cluster_weekly(all_messages)
        elif period_type == "monthly":
            clusters = self._cluster_monthly(all_messages)
        else:
            clusters = self._cluster_daily(all_messages)  # Default

        return clusters

    def identify_cluster_themes(
        self,
        cluster: dict,
    ) -> list[str]:
        """Extract themes from a temporal cluster.

        Args:
            cluster: Cluster dictionary with messages

        Returns:
            List of identified themes
        """
        messages = cluster.get("messages", [])
        if not messages:
            return []

        # Combine message content
        content = "\n".join([m.content[:500] for m in messages[:20]])  # Limit for LLM context

        # Use LLM to extract themes
        system_prompt = """You are a theme extraction system. Extract the main themes and topics from a cluster of messages."""

        prompt = f"""Extract the main themes from the following messages:

{content}

Return a list of 3-5 main themes or topics. Each theme should be a short phrase."""

        try:
            response = self.llm_client.generate_text(
                prompt=prompt, system_prompt=system_prompt
            )
            # Parse response into list of themes
            themes = [line.strip() for line in response.strip().split("\n") if line.strip()]
            # Remove numbering if present
            themes = [
                theme.split(". ", 1)[-1] if ". " in theme else theme for theme in themes
            ]
            return themes[:5]  # Limit to 5 themes
        except Exception:
            # Fallback: simple keyword extraction
            return self._extract_simple_themes(content)

    def get_cluster_timeline(
        self,
        relationship_id: UUID,
        period_type: str = "daily",
        period_start: Optional[datetime] = None,
        period_end: Optional[datetime] = None,
    ) -> dict:
        """Generate timeline view of relationship clusters.

        Args:
            relationship_id: Relationship ID
            period_type: Type of period ("daily", "weekly", "monthly")
            period_start: Start of period
            period_end: End of period

        Returns:
            Timeline dictionary with clusters and themes
        """
        clusters = self.cluster_by_time_periods(
            relationship_id, period_type, period_start, period_end
        )

        # Identify themes for each cluster
        timeline = []
        for cluster in clusters:
            themes = self.identify_cluster_themes(cluster)
            timeline.append(
                {
                    "period_start": cluster["period_start"],
                    "period_end": cluster["period_end"],
                    "message_count": cluster["message_count"],
                    "themes": themes,
                    "summary": cluster.get("summary", ""),
                }
            )

        return {
            "relationship_id": str(relationship_id),
            "period_type": period_type,
            "timeline": timeline,
            "cluster_count": len(timeline),
        }

    def _cluster_daily(self, messages: list[MessageOriginal]) -> list[dict]:
        """Cluster messages by day.

        Args:
            messages: List of messages

        Returns:
            List of daily clusters
        """
        clusters = {}
        for message in messages:
            # Group by date (day)
            date_key = message.created_at.date()
            if date_key not in clusters:
                clusters[date_key] = []
            clusters[date_key].append(message)

        # Convert to list format
        result = []
        for date_key, cluster_messages in sorted(clusters.items()):
            result.append(
                {
                    "period_start": datetime.combine(date_key, datetime.min.time()),
                    "period_end": datetime.combine(date_key, datetime.max.time()),
                    "messages": cluster_messages,
                    "message_count": len(cluster_messages),
                }
            )

        return result

    def _cluster_weekly(self, messages: list[MessageOriginal]) -> list[dict]:
        """Cluster messages by week.

        Args:
            messages: List of messages

        Returns:
            List of weekly clusters
        """
        clusters = {}
        for message in messages:
            # Group by week (year, week number)
            date = message.created_at.date()
            year, week, _ = date.isocalendar()
            week_key = f"{year}-W{week:02d}"
            if week_key not in clusters:
                clusters[week_key] = []
            clusters[week_key].append(message)

        # Convert to list format
        result = []
        for week_key, cluster_messages in sorted(clusters.items()):
            # Find start and end of week
            first_message = min(cluster_messages, key=lambda m: m.created_at)
            last_message = max(cluster_messages, key=lambda m: m.created_at)
            result.append(
                {
                    "period_start": first_message.created_at.replace(
                        hour=0, minute=0, second=0, microsecond=0
                    ),
                    "period_end": last_message.created_at.replace(
                        hour=23, minute=59, second=59, microsecond=999999
                    ),
                    "messages": cluster_messages,
                    "message_count": len(cluster_messages),
                }
            )

        return result

    def _cluster_monthly(self, messages: list[MessageOriginal]) -> list[dict]:
        """Cluster messages by month.

        Args:
            messages: List of messages

        Returns:
            List of monthly clusters
        """
        clusters = {}
        for message in messages:
            # Group by month (year, month)
            date = message.created_at.date()
            month_key = f"{date.year}-{date.month:02d}"
            if month_key not in clusters:
                clusters[month_key] = []
            clusters[month_key].append(message)

        # Convert to list format
        result = []
        for month_key, cluster_messages in sorted(clusters.items()):
            # Find start and end of month
            first_message = min(cluster_messages, key=lambda m: m.created_at)
            last_message = max(cluster_messages, key=lambda m: m.created_at)
            result.append(
                {
                    "period_start": first_message.created_at.replace(
                        day=1, hour=0, minute=0, second=0, microsecond=0
                    ),
                    "period_end": last_message.created_at.replace(
                        hour=23, minute=59, second=59, microsecond=999999
                    ),
                    "messages": cluster_messages,
                    "message_count": len(cluster_messages),
                }
            )

        return result

    def _extract_simple_themes(self, content: str) -> list[str]:
        """Simple fallback theme extraction.

        Args:
            content: Message content

        Returns:
            List of simple themes
        """
        # Very basic keyword-based extraction
        # In a full implementation, this would be more sophisticated
        common_words = {"the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with", "by"}
        words = content.lower().split()
        word_counts = {}
        for word in words:
            if word not in common_words and len(word) > 3:
                word_counts[word] = word_counts.get(word, 0) + 1

        # Get top 5 words
        top_words = sorted(word_counts.items(), key=lambda x: x[1], reverse=True)[:5]
        return [word for word, count in top_words]

