// Timeless Love - MongoDB Schema Definitions
// Use MongoDB's schema validation to enforce data structure

// ============================================
// MEMORY ENRICHMENT SCHEMA
// ============================================
db.createCollection("memory_enrichment", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["memoryId", "userId", "createdAt"],
      properties: {
        memoryId: {
          bsonType: "string",
          description: "UUID of the memory (matches PostgreSQL)"
        },
        userId: {
          bsonType: "string",
          description: "UUID of the user who owns the memory"
        },
        aiCaption: {
          bsonType: "string",
          description: "AI-generated caption for the memory"
        },
        detectedObjects: {
          bsonType: "array",
          items: {
            bsonType: "string"
          },
          description: "List of objects detected in images/videos"
        },
        detectedFaces: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["person", "confidence"],
            properties: {
              person: { bsonType: "string" },
              confidence: { bsonType: "double", minimum: 0, maximum: 1 },
              boundingBox: {
                bsonType: "object",
                properties: {
                  x: { bsonType: "double" },
                  y: { bsonType: "double" },
                  width: { bsonType: "double" },
                  height: { bsonType: "double" }
                }
              }
            }
          },
          description: "Detected faces with confidence scores"
        },
        emotionalTone: {
          bsonType: "string",
          enum: ["joyful", "loving", "nostalgic", "proud", "peaceful", "neutral", "sad"],
          description: "Emotional tone of the memory"
        },
        colors: {
          bsonType: "array",
          items: { bsonType: "string" },
          description: "Dominant colors in the media"
        },
        ageAppropriate: {
          bsonType: "bool",
          description: "Whether content is age-appropriate for children"
        },
        suggestedTags: {
          bsonType: "array",
          items: { bsonType: "string" },
          description: "AI-suggested tags for the memory"
        },
        transcription: {
          bsonType: "string",
          description: "Transcription for video/audio content"
        },
        language: {
          bsonType: "string",
          description: "Detected language of content"
        },
        processingMetadata: {
          bsonType: "object",
          properties: {
            provider: {
              bsonType: "string",
              enum: ["openai", "google-vision", "aws-rekognition", "azure-cognitive"]
            },
            model: { bsonType: "string" },
            processedAt: { bsonType: "date" },
            confidence: { bsonType: "double", minimum: 0, maximum: 1 }
          },
          description: "Metadata about the AI processing"
        },
        createdAt: {
          bsonType: "date",
          description: "Creation timestamp"
        },
        updatedAt: {
          bsonType: "date",
          description: "Last update timestamp"
        }
      }
    }
  }
});

// ============================================
// USER PREFERENCES SCHEMA
// ============================================
db.createCollection("user_preferences", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "createdAt"],
      properties: {
        userId: {
          bsonType: "string",
          description: "UUID of the user"
        },
        theme: {
          bsonType: "string",
          enum: ["light", "dark", "auto"],
          description: "UI theme preference"
        },
        notifications: {
          bsonType: "object",
          properties: {
            email: { bsonType: "bool" },
            push: { bsonType: "bool" },
            sms: { bsonType: "bool" },
            frequency: {
              bsonType: "string",
              enum: ["immediate", "daily", "weekly", "never"]
            }
          },
          description: "Notification preferences"
        },
        privacy: {
          bsonType: "object",
          properties: {
            profileVisibility: {
              bsonType: "string",
              enum: ["public", "family", "private"]
            },
            shareMemories: { bsonType: "bool" }
          },
          description: "Privacy settings"
        },
        language: {
          bsonType: "string",
          pattern: "^[a-z]{2}(-[A-Z]{2})?$",
          description: "Preferred language (ISO 639-1)"
        },
        timezone: {
          bsonType: "string",
          description: "User's timezone (IANA timezone identifier)"
        },
        createdAt: {
          bsonType: "date",
          description: "Creation timestamp"
        },
        updatedAt: {
          bsonType: "date",
          description: "Last update timestamp"
        }
      }
    }
  }
});

// ============================================
// NOTIFICATIONS SCHEMA
// ============================================
db.createCollection("notifications", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "type", "title", "message", "read", "createdAt"],
      properties: {
        userId: {
          bsonType: "string",
          description: "UUID of the recipient user"
        },
        type: {
          bsonType: "string",
          enum: [
            "memory_released",
            "new_memory",
            "reminder",
            "system",
            "security",
            "milestone"
          ],
          description: "Type of notification"
        },
        title: {
          bsonType: "string",
          maxLength: 100,
          description: "Notification title"
        },
        message: {
          bsonType: "string",
          maxLength: 500,
          description: "Notification message"
        },
        relatedMemoryId: {
          bsonType: "string",
          description: "Related memory UUID (if applicable)"
        },
        read: {
          bsonType: "bool",
          description: "Whether notification has been read"
        },
        readAt: {
          bsonType: "date",
          description: "When notification was read"
        },
        sentAt: {
          bsonType: "date",
          description: "When notification was sent"
        },
        createdAt: {
          bsonType: "date",
          description: "Creation timestamp"
        }
      }
    }
  }
});

// ============================================
// ANALYTICS EVENTS SCHEMA
// ============================================
db.createCollection("analytics_events", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["eventType", "createdAt"],
      properties: {
        userId: {
          bsonType: "string",
          description: "UUID of the user (optional for anonymous events)"
        },
        eventType: {
          bsonType: "string",
          enum: [
            "page_view",
            "memory_upload",
            "memory_view",
            "memory_download",
            "login",
            "logout",
            "signup",
            "search",
            "error"
          ],
          description: "Type of analytics event"
        },
        eventData: {
          bsonType: "object",
          description: "Additional event data (flexible schema)"
        },
        sessionId: {
          bsonType: "string",
          description: "Session identifier"
        },
        deviceInfo: {
          bsonType: "object",
          properties: {
            browser: { bsonType: "string" },
            os: { bsonType: "string" },
            device: { bsonType: "string" }
          },
          description: "Device information"
        },
        createdAt: {
          bsonType: "date",
          description: "Event timestamp"
        }
      }
    }
  }
});

// ============================================
// CONTENT MODERATION SCHEMA
// ============================================
db.createCollection("content_moderation", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["memoryId", "status", "createdAt"],
      properties: {
        memoryId: {
          bsonType: "string",
          description: "UUID of the memory being moderated"
        },
        status: {
          bsonType: "string",
          enum: ["pending", "approved", "rejected", "flagged", "under_review"],
          description: "Moderation status"
        },
        flags: {
          bsonType: "array",
          items: {
            bsonType: "string",
            enum: [
              "violence",
              "adult_content",
              "offensive_language",
              "spam",
              "inappropriate",
              "copyright",
              "other"
            ]
          },
          description: "Content flags"
        },
        moderationResults: {
          bsonType: "object",
          properties: {
            violence: { bsonType: "double", minimum: 0, maximum: 1 },
            adult: { bsonType: "double", minimum: 0, maximum: 1 },
            offensive: { bsonType: "double", minimum: 0, maximum: 1 },
            spam: { bsonType: "double", minimum: 0, maximum: 1 }
          },
          description: "AI moderation scores (0-1)"
        },
        moderatedBy: {
          bsonType: "string",
          enum: ["ai", "human", "system"],
          description: "Who/what performed the moderation"
        },
        moderatorId: {
          bsonType: "string",
          description: "UUID of human moderator (if applicable)"
        },
        moderatorNotes: {
          bsonType: "string",
          maxLength: 1000,
          description: "Notes from moderator"
        },
        createdAt: {
          bsonType: "date",
          description: "Creation timestamp"
        },
        reviewedAt: {
          bsonType: "date",
          description: "When moderation review was completed"
        }
      }
    }
  }
});

// ============================================
// CREATE INDEXES
// ============================================

// Memory enrichment indexes
db.memory_enrichment.createIndex({ "memoryId": 1 }, { unique: true });
db.memory_enrichment.createIndex({ "userId": 1 });
db.memory_enrichment.createIndex({ "createdAt": -1 });
db.memory_enrichment.createIndex({ "emotionalTone": 1 });
db.memory_enrichment.createIndex({ "ageAppropriate": 1 });

// User preferences indexes
db.user_preferences.createIndex({ "userId": 1 }, { unique: true });

// Notifications indexes
db.notifications.createIndex({ "userId": 1, "createdAt": -1 });
db.notifications.createIndex({ "userId": 1, "read": 1 });
db.notifications.createIndex({ "type": 1 });
db.notifications.createIndex({ "relatedMemoryId": 1 });
// TTL index to auto-delete old notifications after 90 days
db.notifications.createIndex({ "createdAt": 1 }, { expireAfterSeconds: 7776000 });

// Analytics events indexes
db.analytics_events.createIndex({ "userId": 1, "createdAt": -1 });
db.analytics_events.createIndex({ "eventType": 1, "createdAt": -1 });
db.analytics_events.createIndex({ "sessionId": 1 });
// TTL index to auto-delete old events after 1 year
db.analytics_events.createIndex({ "createdAt": 1 }, { expireAfterSeconds: 31536000 });

// Content moderation indexes
db.content_moderation.createIndex({ "memoryId": 1 });
db.content_moderation.createIndex({ "status": 1, "createdAt": 1 });
db.content_moderation.createIndex({ "moderatedBy": 1 });

// ============================================
// SAMPLE DATA (for testing)
// ============================================

// Insert sample enrichment
db.memory_enrichment.insertOne({
  memoryId: "00000000-0000-0000-0000-000000000001",
  userId: "00000000-0000-0000-0000-000000000001",
  aiCaption: "A beautiful family moment at the park",
  detectedObjects: ["family", "park", "children", "smiles"],
  emotionalTone: "joyful",
  ageAppropriate: true,
  suggestedTags: ["family", "outdoor", "happy"],
  processingMetadata: {
    provider: "openai",
    model: "gpt-4-vision",
    processedAt: new Date(),
    confidence: 0.95
  },
  createdAt: new Date(),
  updatedAt: new Date()
});

// Insert sample preferences
db.user_preferences.insertOne({
  userId: "00000000-0000-0000-0000-000000000001",
  theme: "light",
  notifications: {
    email: true,
    push: true,
    sms: false,
    frequency: "daily"
  },
  privacy: {
    profileVisibility: "family",
    shareMemories: false
  },
  language: "en-US",
  timezone: "America/New_York",
  createdAt: new Date(),
  updatedAt: new Date()
});

print("MongoDB schemas and indexes created successfully!");
print("Collections: memory_enrichment, user_preferences, notifications, analytics_events, content_moderation");
