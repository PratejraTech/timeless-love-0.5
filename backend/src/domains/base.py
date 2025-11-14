"""Base classes for domain plugins."""

from abc import ABC, abstractmethod
from typing import Optional
from uuid import UUID

from ..models.schemas import MessageOriginal, MessageTranslation, RoleProfile


class DomainPlugin(ABC):
    """Abstract base class for domain-specific plugins.

    Domain plugins extend the core engine with domain-specific logic
    while maintaining the general-purpose architecture.
    """

    @property
    @abstractmethod
    def domain_name(self) -> str:
        """Return the domain identifier (e.g., 'timeless_love')."""
        pass

    @abstractmethod
    def validate_role_profile(self, role_profile: RoleProfile) -> bool:
        """Validate that a role profile is valid for this domain.

        Args:
            role_profile: The role profile to validate

        Returns:
            True if valid, False otherwise
        """
        pass

    @abstractmethod
    def get_translation_context(
        self,
        message_original: MessageOriginal,
        from_role_profile: RoleProfile,
        to_role_profile: RoleProfile,
    ) -> dict:
        """Get domain-specific context for translation.

        Args:
            message_original: The original message to translate
            from_role_profile: The role profile sending the message
            to_role_profile: The role profile receiving the translation

        Returns:
            Dictionary of context information for the translation engine
        """
        pass

    def enrich_role_metadata(self, role_profile: RoleProfile) -> dict:
        """Enrich role profile metadata with domain-specific information.

        Override this method to add domain-specific metadata to role profiles.

        Args:
            role_profile: The role profile to enrich

        Returns:
            Dictionary of additional metadata to merge
        """
        return {}

    def enrich_relationship_metadata(self, relationship_id: UUID) -> dict:
        """Enrich relationship metadata with domain-specific information.

        Override this method to add domain-specific metadata to relationships.

        Args:
            relationship_id: The relationship ID

        Returns:
            Dictionary of additional metadata to merge
        """
        return {}

    def get_system_prompt(
        self,
        from_role: RoleProfile,
        to_role: RoleProfile,
        direction: Optional[str] = None,
    ) -> Optional[str]:
        """Get domain-specific system prompt for translation.

        Returns None to use generic prompt, or a custom prompt string.
        Override this method to provide domain-specific prompts.

        Args:
            from_role: From role profile
            to_role: To role profile
            direction: Translation direction (optional, can be inferred)

        Returns:
            System prompt string or None to use default
        """
        return None  # Default: use generic prompt


class TranslationEngine(ABC):
    """Abstract base class for translation engines.

    Translation engines handle the actual LLM-backed translation
    of messages between roles.
    """

    @abstractmethod
    def translate(
        self,
        message_original: MessageOriginal,
        from_role_profile: RoleProfile,
        to_role_profile: RoleProfile,
        domain_plugin: DomainPlugin,
    ) -> MessageTranslation:
        """Translate a message from one role to another.

        Args:
            message_original: The original message to translate
            from_role_profile: The role profile sending the message
            to_role_profile: The role profile receiving the translation
            domain_plugin: The domain plugin providing context

        Returns:
            A MessageTranslation object with the translated content
        """
        pass

    @abstractmethod
    def preserve_meaning(
        self,
        original_content: str,
        translated_content: str,
    ) -> float:
        """Assess how well meaning is preserved in translation.

        Args:
            original_content: The original message content
            translated_content: The translated message content

        Returns:
            A score between 0.0 and 1.0 indicating meaning preservation
        """
        pass

    @abstractmethod
    def preserve_emotion(
        self,
        original_content: str,
        translated_content: str,
    ) -> float:
        """Assess how well emotional content is preserved in translation.

        Args:
            original_content: The original message content
            translated_content: The translated message content

        Returns:
            A score between 0.0 and 1.0 indicating emotional accuracy
        """
        pass

