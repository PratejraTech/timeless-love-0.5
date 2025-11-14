"""Main classification orchestrator."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...domains.base import DomainPlugin
from ...models.schemas import Interaction, MessageOriginal, RoleProfile
from ...repositories import InteractionRepository
from .direction_determiner import DirectionDeterminer, TranslationDirection
from .domain_detector import DomainDetector
from .role_identifier import RoleIdentifier
from .schema_selector import SchemaSelector


class ClassificationResult:
    """Result of classification."""

    def __init__(
        self,
        domain: str,
        from_role: RoleProfile,
        to_role: RoleProfile,
        direction: TranslationDirection,
        schema_config: dict,
        interaction: Optional[Interaction] = None,
    ):
        """Initialize classification result.

        Args:
            domain: Detected domain
            from_role: From role profile
            to_role: To role profile
            direction: Translation direction
            schema_config: Schema configuration
            interaction: Interaction object (if available)
        """
        self.domain = domain
        self.from_role = from_role
        self.to_role = to_role
        self.direction = direction
        self.schema_config = schema_config
        self.interaction = interaction


class Classifier:
    """Main classifier that orchestrates domain, role, direction, and schema detection."""

    def __init__(
        self,
        db: Session,
        domain_plugins: dict[str, DomainPlugin],
    ):
        """Initialize classifier.

        Args:
            db: Database session
            domain_plugins: Dictionary mapping domain names to domain plugins
        """
        self.db = db
        self.domain_detector = DomainDetector(db, domain_plugins)
        self.role_identifier = RoleIdentifier(db)
        self.direction_determiner = DirectionDeterminer()
        self.schema_selector = SchemaSelector(domain_plugins)
        self.interaction_repo = InteractionRepository(db)

    def classify(
        self,
        message_original: MessageOriginal,
        interaction_id: Optional[UUID] = None,
        from_role_id: Optional[UUID] = None,
        to_role_id: Optional[UUID] = None,
    ) -> ClassificationResult:
        """Classify message for translation.

        Args:
            message_original: Original message to classify
            interaction_id: Interaction ID (preferred)
            from_role_id: From role profile ID
            to_role_id: To role profile ID

        Returns:
            ClassificationResult with all classification information
        """
        # Get interaction if available
        interaction = None
        if interaction_id:
            interaction = self.interaction_repo.get(interaction_id)

        # Detect domain
        domain = self.domain_detector.detect(
            relationship_id=interaction.relationship_id if interaction else None,
            content=message_original.content,
            metadata=message_original.metadata,
        )
        if not domain:
            raise ValueError("Could not determine domain for classification")

        # Identify roles
        from_role, to_role = self.role_identifier.identify(
            interaction_id=interaction_id,
            from_role_id=from_role_id,
            to_role_id=to_role_id,
        )
        if not from_role or not to_role:
            raise ValueError("Could not identify both roles for classification")

        # Determine direction
        direction = self.direction_determiner.determine(
            interaction=interaction, from_role=from_role, to_role=to_role
        )

        # Select schema
        schema_config = self.schema_selector.select_schema(
            domain, direction, message_original, from_role, to_role
        )

        return ClassificationResult(
            domain=domain,
            from_role=from_role,
            to_role=to_role,
            direction=direction,
            schema_config=schema_config,
            interaction=interaction,
        )

