"""Relationship alert database model."""

from sqlalchemy import Column, DateTime, Enum, ForeignKey, Index, String, Text
from sqlalchemy.orm import relationship as sa_relationship

from .base import BaseModel


class RelationshipAlert(BaseModel):
    """Relationship alert table - structural anomaly or risk indicators."""

    __tablename__ = "relationship_alerts"

    relationship_id = Column(
        String(36),
        ForeignKey("relationships.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    alert_type = Column(String(50), nullable=False, index=True)
    severity = Column(
        Enum("low", "medium", "high", "critical", name="alert_severity"),
        nullable=False,
        index=True,
    )
    status = Column(
        Enum("open", "acknowledged", "resolved", "dismissed", name="alert_status"),
        nullable=False,
        default="open",
        server_default="open",
        index=True,
    )
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    detected_at = Column(DateTime(timezone=True), nullable=False, index=True)
    extra_metadata = Column("metadata", Text, nullable=False, server_default="{}")

    # Relationships
    relationship = sa_relationship("Relationship", back_populates="alerts")

    # Indexes
    __table_args__ = (
        Index("idx_relationship_alert_status_severity", "relationship_id", "status", "severity"),
        Index("idx_relationship_alert_detected", "relationship_id", "detected_at"),
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<RelationshipAlert(id={self.id}, relationship_id={self.relationship_id}, alert_type={self.alert_type}, severity={self.severity})>"

