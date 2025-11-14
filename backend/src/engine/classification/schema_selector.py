"""Select appropriate translation schema."""

from typing import Optional

from ...domains.base import DomainPlugin
from ...models.schemas import MessageOriginal, RoleProfile
from .direction_determiner import TranslationDirection


class SchemaSelector:
    """Selects appropriate translation schema based on domain and direction."""

    def __init__(self, domain_plugins: dict[str, DomainPlugin]):
        """Initialize schema selector.

        Args:
            domain_plugins: Dictionary mapping domain names to domain plugins
        """
        self.domain_plugins = domain_plugins

    def select_schema(
        self,
        domain: str,
        direction: TranslationDirection,
        message_original: MessageOriginal,
        from_role: RoleProfile,
        to_role: RoleProfile,
    ) -> dict:
        """Select translation schema configuration.

        Args:
            domain: Domain name
            direction: Translation direction
            message_original: Original message
            from_role: From role profile
            to_role: To role profile

        Returns:
            Dictionary with schema configuration
        """
        # Get domain plugin
        plugin = self.domain_plugins.get(domain)
        if not plugin:
            raise ValueError(f"Domain plugin not found for domain: {domain}")

        # Get translation context from domain plugin
        context = plugin.get_translation_context(message_original, from_role, to_role)

        # Build schema configuration
        schema_config = {
            "domain": domain,
            "direction": direction.value,
            "from_role": from_role.role_name,
            "to_role": to_role.role_name,
            "context": context,
            "message_metadata": message_original.metadata or {},
        }

        return schema_config

    def get_translation_prompt_config(
        self,
        domain: str,
        direction: TranslationDirection,
        message_original: MessageOriginal,
        from_role: RoleProfile,
        to_role: RoleProfile,
    ) -> dict:
        """Get prompt configuration for translation.

        Args:
            domain: Domain name
            direction: Translation direction
            message_original: Original message
            from_role: From role profile
            to_role: To role profile

        Returns:
            Dictionary with prompt configuration
        """
        schema_config = self.select_schema(
            domain, direction, message_original, from_role, to_role
        )

        # Add prompt-specific configuration
        prompt_config = {
            **schema_config,
            "content": message_original.content,
            "content_type": message_original.content_type,
            "language_code": message_original.language_code,
        }

        return prompt_config

