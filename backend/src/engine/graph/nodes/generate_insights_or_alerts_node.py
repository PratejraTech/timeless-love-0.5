"""Generate insights or alerts node for graph execution."""

from datetime import datetime
from typing import Any

from sqlalchemy.orm import Session

from ....engine.insights import AlertGenerator, MetricsGenerator
from ..state import TranslationState


def create_generate_insights_or_alerts_node(
    db: Session, enabled: bool = True
) -> callable:
    """Create generate insights or alerts node with dependencies.

    Args:
        db: Database session
        enabled: Whether insights generation is enabled

    Returns:
        Generate insights or alerts node function
    """

    def generate_insights_or_alerts(state: TranslationState) -> dict[str, Any]:
        """Node for generating insights and alerts.

        Args:
            state: Current graph state

        Returns:
            Updated state dictionary
        """
        # This is an optional node that can be conditionally executed
        if not enabled:
            return {
                "step_history": state.step_history + ["generate_insights_or_alerts"],
            }

        if not state.relationship_id:
            return {
                "step_history": state.step_history + ["generate_insights_or_alerts"],
            }

        try:
            metrics_generator = MetricsGenerator(db)
            alert_generator = AlertGenerator(db)

            # Generate all metrics for the relationship
            metrics = metrics_generator.generate_all_metrics(
                relationship_id=state.relationship_id,
                period_days=30,  # Default period
            )

            # Store metrics in state
            metrics_updates = state.metrics_updates or []
            metrics_updates.append(
                {
                    "generated_at": datetime.utcnow().isoformat(),
                    "metrics_generated": len(metrics),
                    "metric_types": [m.metric_type for m in metrics],
                }
            )

            # Check for alerts (if alert generator is available)
            # This is optional and non-blocking
            alerts = []
            try:
                # alerts = alert_generator.check_for_alerts(state.relationship_id)
                pass  # Placeholder - implement alert checking if needed
            except Exception:
                pass  # Non-blocking

            return {
                "metrics_updates": metrics_updates,
                "step_history": state.step_history + ["generate_insights_or_alerts"],
            }
        except Exception as e:
            # Non-blocking: log error but continue
            return {
                "error": f"Insights generation failed (non-blocking): {str(e)}",
                "step_history": state.step_history + ["generate_insights_or_alerts"],
            }

    return generate_insights_or_alerts

