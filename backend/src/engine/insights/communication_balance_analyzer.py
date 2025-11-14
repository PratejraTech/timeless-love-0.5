"""Communication balance analysis for relationships."""

from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...repositories import InteractionRepository, MessageOriginalRepository


class CommunicationBalanceAnalyzer:
    """Analyzes communication balance between roles."""

    def __init__(self, db: Session):
        """Initialize communication balance analyzer.

        Args:
            db: Database session
        """
        self.db = db
        self.interaction_repo = InteractionRepository(db)
        self.message_repo = MessageOriginalRepository(db)

    def calculate_communication_imbalance(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> dict:
        """Measure balance between roles in communication.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Dictionary with communication imbalance metrics
        """
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=10000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        if not interactions:
            return {
                "relationship_id": str(relationship_id),
                "imbalance_score": 0.0,
                "message_distribution": {},
                "interaction_distribution": {},
            }

        # Count messages and interactions per role
        role_message_counts = {}
        role_interaction_counts = {}
        role_initiation_counts = {}

        for interaction in interactions:
            from_role_id = str(interaction.from_role_profile_id)
            to_role_id = str(interaction.to_role_profile_id)

            # Count interactions initiated by each role
            role_initiation_counts[from_role_id] = role_initiation_counts.get(from_role_id, 0) + 1

            # Count interactions for each role
            role_interaction_counts[from_role_id] = role_interaction_counts.get(from_role_id, 0) + 1
            role_interaction_counts[to_role_id] = role_interaction_counts.get(to_role_id, 0) + 1

            # Count messages
            messages = self.message_repo.get_by_interaction(interaction.id)
            role_message_counts[from_role_id] = role_message_counts.get(from_role_id, 0) + len(messages)

        # Calculate imbalance score (0.0 = perfect balance, 1.0 = complete imbalance)
        if not role_message_counts:
            return {
                "relationship_id": str(relationship_id),
                "imbalance_score": 0.0,
                "message_distribution": {},
                "interaction_distribution": {},
            }

        total_messages = sum(role_message_counts.values())
        max_role_messages = max(role_message_counts.values())
        imbalance_score = 1.0 - (2 * max_role_messages / total_messages - 1) if total_messages > 0 else 0.0

        return {
            "relationship_id": str(relationship_id),
            "imbalance_score": max(0.0, min(1.0, imbalance_score)),
            "message_distribution": role_message_counts,
            "interaction_distribution": role_interaction_counts,
            "initiation_distribution": role_initiation_counts,
            "total_messages": total_messages,
            "total_interactions": len(interactions),
        }

    def analyze_message_distribution(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> dict:
        """Analyze message count distribution per role.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Dictionary with message distribution analysis
        """
        imbalance = self.calculate_communication_imbalance(relationship_id, period_days)

        message_distribution = imbalance.get("message_distribution", {})
        if not message_distribution:
            return {
                "relationship_id": str(relationship_id),
                "distribution": {},
                "balance_ratio": 1.0,
            }

        total_messages = sum(message_distribution.values())
        distribution_ratios = {
            role_id: count / total_messages for role_id, count in message_distribution.items()
        }

        # Calculate balance ratio (1.0 = perfect balance)
        if len(distribution_ratios) == 2:
            ratios = list(distribution_ratios.values())
            balance_ratio = 1.0 - abs(ratios[0] - ratios[1])
        else:
            balance_ratio = 1.0 - max(distribution_ratios.values()) + min(distribution_ratios.values())

        return {
            "relationship_id": str(relationship_id),
            "distribution": distribution_ratios,
            "balance_ratio": max(0.0, min(1.0, balance_ratio)),
            "total_messages": total_messages,
        }

    def detect_response_patterns(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> dict:
        """Detect who initiates vs responds.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Dictionary with response pattern analysis
        """
        cutoff_date = datetime.utcnow() - timedelta(days=period_days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=10000
        )
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        # Sort by time
        interactions.sort(key=lambda i: i.created_at)

        role_initiation_counts = {}
        role_response_counts = {}

        # Track conversation threads
        last_role = None
        for interaction in interactions:
            from_role_id = str(interaction.from_role_profile_id)

            # Count initiations
            role_initiation_counts[from_role_id] = role_initiation_counts.get(from_role_id, 0) + 1

            # Count responses (if this is a response to previous message)
            if last_role and from_role_id != last_role:
                role_response_counts[from_role_id] = role_response_counts.get(from_role_id, 0) + 1

            last_role = from_role_id

        total_initiations = sum(role_initiation_counts.values())
        total_responses = sum(role_response_counts.values())

        return {
            "relationship_id": str(relationship_id),
            "initiation_distribution": {
                role_id: count / total_initiations if total_initiations > 0 else 0.0
                for role_id, count in role_initiation_counts.items()
            },
            "response_distribution": {
                role_id: count / total_responses if total_responses > 0 else 0.0
                for role_id, count in role_response_counts.items()
            },
            "total_initiations": total_initiations,
            "total_responses": total_responses,
        }

    def calculate_turn_taking_balance(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> float:
        """Measure turn-taking equity.

        Args:
            relationship_id: Relationship ID
            period_days: Period in days

        Returns:
            Turn-taking balance score (0.0-1.0, higher = more balanced)
        """
        patterns = self.detect_response_patterns(relationship_id, period_days)

        initiation_dist = patterns.get("initiation_distribution", {})
        response_dist = patterns.get("response_distribution", {})

        if not initiation_dist or not response_dist:
            return 0.5  # Neutral if insufficient data

        # Calculate balance: how evenly distributed are initiations and responses?
        if len(initiation_dist) == 2 and len(response_dist) == 2:
            # Two roles: calculate how balanced
            init_ratios = list(initiation_dist.values())
            resp_ratios = list(response_dist.values())

            # Perfect balance = both roles initiate and respond equally
            init_balance = 1.0 - abs(init_ratios[0] - init_ratios[1])
            resp_balance = 1.0 - abs(resp_ratios[0] - resp_ratios[1])

            # Average of initiation and response balance
            balance = (init_balance + resp_balance) / 2.0
        else:
            # Multiple roles: calculate variance
            init_values = list(initiation_dist.values())
            resp_values = list(response_dist.values())

            # Calculate how close to equal distribution
            expected = 1.0 / len(init_values)
            init_balance = 1.0 - sum(abs(v - expected) for v in init_values)
            resp_balance = 1.0 - sum(abs(v - expected) for v in resp_values)

            balance = (init_balance + resp_balance) / 2.0

        return max(0.0, min(1.0, balance))

