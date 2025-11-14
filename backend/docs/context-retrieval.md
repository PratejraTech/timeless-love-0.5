# Context Retrieval System

This document describes the context retrieval system for translations.

## Overview

The context retrieval system pulls historical context to inform translations, including role preferences, past communication, emotional patterns, and relationship state.

## Context Layers

### 1. Role Context

Retrieved by `RoleContextRetriever`:
- Role profile metadata
- Communication preferences
- Preferred tone and style
- Language preferences
- Formality level

### 2. Historical Context

Retrieved by `HistoricalRetriever`:
- Recent messages in the relationship
- Conversation patterns
- Communication frequency
- Recent translations

### 3. Emotional Context

Retrieved by `EmotionalPatternAnalyzer`:
- Sentiment trends
- Emotional patterns
- Intensity patterns
- Current emotional state

### 4. Relationship Context

Retrieved by `RelationshipStateTracker`:
- Relationship state
- Communication frequency
- Relationship health metrics
- Recent activity

## Context Service

The `ContextService` orchestrates all context retrieval and combines them into a comprehensive context dictionary for translation.

## Usage in Translation

Context is used to:
- Adapt language and tone for target role
- Preserve relationship-specific communication patterns
- Maintain emotional continuity
- Respect role preferences
- Ensure appropriate formality and style

## Semantic Search

The system uses embeddings for semantic search of historical messages. This allows finding relevant past communications even when exact keywords don't match.

## Performance Considerations

- Context retrieval is cached where possible
- Recent context is prioritized
- Limits are applied to prevent excessive context size
- Semantic search uses efficient vector similarity

