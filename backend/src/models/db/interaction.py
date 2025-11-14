"""Interaction database model."""

from sqlalchemy import Column, ForeignKey, Index, String
from sqlalchemy.orm import relationship as sa_relationship

from .base import BaseModel


class Interaction(BaseModel):
    """Interaction table - single communication event between roles."""

    __tablename__ = "interactions"

    relationship_id = Column(
        String(36),
        ForeignKey("relationships.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    from_role_profile_id = Column(
        String(36),
        ForeignKey("role_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    to_role_profile_id = Column(
        String(36),
        ForeignKey("role_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    interaction_type = Column(String(50), nullable=False, index=True)
    interaction_metadata = Column(String, nullable=False, server_default="{}")

    # Relationships
    relationship = sa_relationship("Relationship", back_populates="interactions")
    from_role_profile = sa_relationship(
        "RoleProfile",
        foreign_keys=[from_role_profile_id],
        back_populates="interactions_from",
    )
    to_role_profile = sa_relationship(
        "RoleProfile",
        foreign_keys=[to_role_profile_id],
        back_populates="interactions_to",
    )
    messages_original = sa_relationship("MessageOriginal", back_populates="interaction", cascade="all, delete-orphan")
    media_assets = sa_relationship("MediaAsset", back_populates="interaction", cascade="all, delete-orphan")

    # Indexes
    __table_args__ = (
        Index("idx_interaction_relationship_created", "relationship_id", "created_at"),
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<Interaction(id={self.id}, relationship_id={self.relationship_id}, type={self.interaction_type})>"

