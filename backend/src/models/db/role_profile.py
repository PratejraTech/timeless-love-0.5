"""Role profile database model."""

from sqlalchemy import Column, ForeignKey, Index, String, Text
from sqlalchemy.orm import relationship

from .base import BaseModel


class RoleProfile(BaseModel):
    """Role profile table - person acting in a specific role within a domain."""

    __tablename__ = "role_profiles"

    person_id = Column(String(36), ForeignKey("persons.id", ondelete="CASCADE"), nullable=False)
    domain = Column(String(100), nullable=False, index=True)
    role_name = Column(String(100), nullable=False)
    role_metadata = Column(Text, nullable=False, server_default="{}")

    # Relationships
    person = relationship("Person", back_populates="role_profiles")
    relationship_role_profiles = relationship(
        "RelationshipRoleProfile",
        back_populates="role_profile",
        cascade="all, delete-orphan",
    )
    interactions_from = relationship(
        "Interaction",
        foreign_keys="Interaction.from_role_profile_id",
        back_populates="from_role_profile",
    )
    interactions_to = relationship(
        "Interaction",
        foreign_keys="Interaction.to_role_profile_id",
        back_populates="to_role_profile",
    )

    # Indexes
    __table_args__ = (
        Index("idx_role_profile_person_domain", "person_id", "domain"),
    )

    def __repr__(self) -> str:
        """String representation."""
        return f"<RoleProfile(id={self.id}, person_id={self.person_id}, domain={self.domain}, role_name={self.role_name})>"

