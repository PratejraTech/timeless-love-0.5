# Translation Pipeline

This document describes the translation pipeline in detail.

## Overview

The translation pipeline converts communication between roles into role-appropriate representations while preserving meaning, intent, emotional content, and context.

## Pipeline Stages

### 1. Intent Extraction

The `IntentExtractor` analyzes the original message to identify:
- **Explicit intents**: What the sender directly states they want
- **Implicit intents**: What the sender likely wants but doesn't state directly
- **Goals**: The overall communication goals
- **Must preserve points**: Key information, feelings, or facts that must be preserved

### 2. Emotion Extraction

The `EmotionExtractor` identifies:
- **Sentiment**: Overall sentiment (positive, negative, neutral, mixed)
- **Intensity**: Emotional intensity (0.0-1.0)
- **Primary emotions**: Specific emotions detected
- **Emotional triggers**: What triggered the emotions
- **Needs softening**: Whether message needs softening
- **Needs grounding**: Whether message needs reassurance

### 3. Key Point Identification

The `KeyPointIdentifier` extracts:
- **Factual points**: Specific facts, events, or information
- **Emotional points**: Emotional content, feelings, or sentiments
- **Relational points**: Relationship-relevant information
- **Values points**: Values, beliefs, or principles expressed
- **Action points**: Actions, requests, or commitments

### 4. Translation Generation

The `TranslationEngine` uses OpenAI with structured output to:
1. Combine extracted intents, emotions, and key points
2. Retrieve domain-specific context from domain plugin
3. Retrieve historical context from context service
4. Generate translation using LLM with structured output
5. Validate translation against Pydantic schema

### 5. Quality Validation

The translation is validated for:
- **Meaning preservation**: Score ≥ 0.7
- **Emotion preservation**: Score ≥ 0.6
- **Safety**: No harmful content, no hallucinations
- **Schema compliance**: Validates against `MessageTranslationCreate` schema

## Structured Output

All LLM calls use Pydantic models via OpenAI's structured output feature. This ensures:
- Type safety
- Schema compliance
- No freeform output
- Deterministic parsing

## Context Integration

Translation uses three layers of context:

1. **Domain Context**: From domain plugin (`get_translation_context`)
2. **Historical Context**: From context service (past communications, patterns)
3. **Role Context**: Role preferences and metadata

## Safety Integration

The safety system validates translations for:
- Harmful content detection
- Hallucination detection
- Meaning preservation
- Tone preservation

Translations that fail safety checks are rejected.

## Append-Only Pattern

Translations are always new records, never updates. This ensures:
- Immutability of original messages
- Full audit trail
- Reproducibility
- No data loss

