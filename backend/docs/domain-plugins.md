# Domain Plugin Architecture

This document describes how to create and use domain plugins to extend the core translation engine with domain-specific logic.

## Overview

Domain plugins allow you to extend the general-purpose translation engine with domain-specific behavior without modifying the core engine. This maintains the principle that **domains are plug-ins, not forks**.

## Architecture Principles

1. **Domain Neutral**: The core engine never contains domain-specific logic
2. **Role Neutral**: The core engine works with any role definitions
3. **Extensible**: New domains can be added without modifying core code
4. **Type Safe**: All plugins use strongly-typed Pydantic schemas
5. **Context Aware**: Plugins can provide domain-specific context for translations

## Base Classes

### DomainPlugin

Abstract base class that all domain plugins must implement.

**Required Methods**:

- `domain_name` (property): Returns the domain identifier string
- `validate_role_profile(role_profile: RoleProfile) -> bool`: Validates role profiles for this domain
- `get_translation_context(...) -> dict`: Provides context for translations

**Optional Methods**:

- `enrich_role_metadata(role_profile: RoleProfile) -> dict`: Adds domain-specific metadata to role profiles
- `enrich_relationship_metadata(relationship_id: UUID) -> dict`: Adds domain-specific metadata to relationships

### TranslationEngine

Abstract base class for LLM-backed translation engines.

**Required Methods**:

- `translate(...) -> MessageTranslation`: Performs the actual translation
- `preserve_meaning(...) -> float`: Assesses meaning preservation (0.0-1.0)
- `preserve_emotion(...) -> float`: Assesses emotional accuracy (0.0-1.0)

## Creating a Domain Plugin

### Step 1: Create Domain Directory

Create a directory for your domain under `src/domains/`:

```
src/domains/
  your_domain/
    __init__.py
    plugin.py
    roles.py  # Optional: domain-specific role definitions
    schemas.py  # Optional: domain-specific Pydantic schemas
```

### Step 2: Implement DomainPlugin

```python
from src.domains.base import DomainPlugin
from src.models.schemas import MessageOriginal, MessageTranslation, RoleProfile

class YourDomainPlugin(DomainPlugin):
    """Your domain plugin implementation."""

    @property
    def domain_name(self) -> str:
        """Return the domain identifier."""
        return "your_domain"

    def validate_role_profile(self, role_profile: RoleProfile) -> bool:
        """Validate role profile for this domain."""
        if role_profile.domain != self.domain_name:
            return False
        
        # Add domain-specific validation
        valid_roles = ["role_a", "role_b", "role_c"]
        return role_profile.role_name in valid_roles

    def get_translation_context(
        self,
        message_original: MessageOriginal,
        from_role_profile: RoleProfile,
        to_role_profile: RoleProfile,
    ) -> dict:
        """Get domain-specific context for translation."""
        return {
            "domain": self.domain_name,
            "from_role": from_role_profile.role_name,
            "to_role": to_role_profile.role_name,
            "relationship_context": from_role_profile.role_metadata.get("relationship_context", {}),
            # Add domain-specific context here
        }

    def enrich_role_metadata(self, role_profile: RoleProfile) -> dict:
        """Enrich role profile with domain-specific metadata."""
        return {
            "domain_specific_field": "value",
            # Add domain-specific metadata
        }
```

### Step 3: Register Domain Plugin

In your domain's `__init__.py`:

```python
from .plugin import YourDomainPlugin

__all__ = ["YourDomainPlugin"]
```

## Domain-Specific Extensions

### Custom Role Definitions

You can define domain-specific role types and validations:

```python
# src/domains/your_domain/roles.py
from enum import Enum

class YourDomainRole(str, Enum):
    """Domain-specific role types."""
    ROLE_A = "role_a"
    ROLE_B = "role_b"
    ROLE_C = "role_c"
```

### Custom Schemas

You can extend core schemas with domain-specific fields:

```python
# src/domains/your_domain/schemas.py
from pydantic import BaseModel
from src.models.schemas import RoleProfile

class YourDomainRoleProfile(RoleProfile):
    """Extended role profile with domain-specific fields."""
    domain_specific_field: str

    class Config:
        from_attributes = True
```

**Note**: Domain-specific schemas should extend core schemas, not replace them. Store domain-specific data in the `*_metadata` JSONB columns.

## Using Domain Plugins

### Initialization

```python
from src.domains import YourDomainPlugin
from src.db import get_db

# Initialize domain plugin
domain_plugin = YourDomainPlugin()

# Get database session
db = next(get_db())
```

### Validating Role Profiles

```python
from src.repositories import RoleProfileRepository
from src.models.schemas import RoleProfileCreate

role_repo = RoleProfileRepository(db)

# Create role profile
role = role_repo.create_from_schema(
    RoleProfileCreate(
        person_id=person.id,
        domain="your_domain",
        role_name="role_a"
    )
)

# Validate with domain plugin
is_valid = domain_plugin.validate_role_profile(role)
```

### Getting Translation Context

```python
from src.repositories import MessageOriginalRepository

message_repo = MessageOriginalRepository(db)
original = message_repo.get(message_id)

# Get translation context
context = domain_plugin.get_translation_context(
    message_original=original,
    from_role_profile=from_role,
    to_role_profile=to_role
)
```

## Best Practices

1. **Keep Core Engine Clean**: Never add domain-specific logic to core engine files
2. **Use Metadata Columns**: Store domain-specific data in `*_metadata` JSONB columns
3. **Validate Early**: Validate role profiles and relationships at creation time
4. **Type Safety**: Use Pydantic schemas for all domain-specific data structures
5. **Documentation**: Document domain-specific roles, relationships, and behaviors
6. **Testing**: Write tests for domain-specific logic
7. **Versioning**: Consider versioning your domain plugin for compatibility

## Example: Timeless Love Domain

See `src/domains/timeless_love/` for a complete example implementation.

## Integration with Translation Engine

Domain plugins work with translation engines to provide context-aware translations:

```python
from src.domains.base import TranslationEngine
from src.domains import YourDomainPlugin

class YourTranslationEngine(TranslationEngine):
    """Your translation engine implementation."""

    def translate(
        self,
        message_original: MessageOriginal,
        from_role_profile: RoleProfile,
        to_role_profile: RoleProfile,
        domain_plugin: DomainPlugin,
    ) -> MessageTranslation:
        """Translate using domain-specific context."""
        # Get domain context
        context = domain_plugin.get_translation_context(
            message_original, from_role_profile, to_role_profile
        )
        
        # Perform translation with context
        # ... translation logic ...
        
        return MessageTranslation(...)
```

## Extensibility Points

Domain plugins can extend the system at these points:

1. **Role Validation**: Validate role profiles for domain-specific rules
2. **Translation Context**: Provide domain-specific context for translations
3. **Metadata Enrichment**: Add domain-specific metadata to entities
4. **Custom Schemas**: Define domain-specific data structures (stored in metadata)
5. **Translation Logic**: Implement domain-specific translation strategies (via TranslationEngine)

## Migration Path

When adding a new domain:

1. Create domain plugin class
2. Implement required methods
3. Add domain-specific schemas (if needed)
4. Register domain plugin
5. Update documentation
6. Write tests
7. Deploy

The core engine requires no changes.

