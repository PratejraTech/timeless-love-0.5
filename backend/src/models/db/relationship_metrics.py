"""Relationship metrics database model."""

from sqlalchemy import Column, DateTime, Float, ForeignKey, Index, String, Text
from sqlalchemy.orm import relationship as sa_relationship

from .base import BaseModel


class RelationshipMetrics(BaseModel):
    """Relationship metrics table - aggregation layer for relationship health and patterns."""

    __tablename__ = "relationship_metrics"

    relationship_id = Column(
        String(36),
        ForeignKey("relationships.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    metric_type = Column(String(50), nullable=False, index=True)
    metric_value = Column(Float, nullable=False)
    metric_unit = Column(String(20), nullable=True)
    period_start = Column(DateTime(timezone=True), nullable=False, index=True)
    period_end = Column(DateTime(timezone=True), nullable=False, index=True)
    extra_metadata = Column("metadata", Text, nullable=False, server_default="{}")

    # Relationships
    relationship = sa_relationship("Relationship", back_populates="metrics")

    # Indexes
    __table_args__ = (
        Index("idx_relationship_metrics_type_period", "relationship_id", "metric_type", "period_start"),
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<RelationshipMetrics(id={self.id}, relationship_id={self.relationship_id}, metric_type={self.metric_type})>"

