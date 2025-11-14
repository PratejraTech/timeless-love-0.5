import { MongoClient, ObjectId } from 'npm:mongodb@6';

// MongoDB Service for flexible document storage
class MongoDBService {
  private client: MongoClient | null = null;
  private connectionString: string;
  private dbName: string;
  private isConnected: boolean = false;

  constructor() {
    this.connectionString = Deno.env.get('MONGODB_URI') || '';
    this.dbName = Deno.env.get('MONGODB_DATABASE') || 'timeless_love';

    if (!this.connectionString) {
      console.warn('MongoDB connection string not configured. MongoDB features will be disabled.');
    }
  }

  /**
   * Connect to MongoDB
   */
  async connect(): Promise<boolean> {
    if (this.isConnected || !this.connectionString) {
      return this.isConnected;
    }

    try {
      this.client = new MongoClient(this.connectionString);
      await this.client.connect();
      this.isConnected = true;
      console.log('MongoDB connected successfully');
      return true;
    } catch (error) {
      console.error('MongoDB connection error:', error);
      this.isConnected = false;
      return false;
    }
  }

  /**
   * Get database instance
   */
  private getDb() {
    if (!this.client || !this.isConnected) {
      throw new Error('MongoDB not connected');
    }
    return this.client.db(this.dbName);
  }

  /**
   * Close connection
   */
  async close(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.isConnected = false;
      console.log('MongoDB connection closed');
    }
  }

  // ============================================
  // MEMORY ENRICHMENT
  // ============================================

  /**
   * Store AI enrichment results for a memory
   */
  async storeEnrichment(enrichmentData: {
    memoryId: string;
    userId: string;
    aiCaption?: string;
    detectedObjects?: string[];
    detectedFaces?: Array<{
      person: string;
      confidence: number;
      boundingBox?: Record<string, number>;
    }>;
    emotionalTone?: string;
    colors?: string[];
    ageAppropriate?: boolean;
    suggestedTags?: string[];
    transcription?: string;
    language?: string;
    processingMetadata?: {
      provider: string;
      model: string;
      processedAt: Date;
      confidence: number;
    };
  }): Promise<{ success: boolean; id?: string; error?: string }> {
    try {
      await this.connect();
      const db = this.getDb();
      const collection = db.collection('memory_enrichment');

      const document = {
        ...enrichmentData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = await collection.insertOne(document);

      return {
        success: true,
        id: result.insertedId.toString(),
      };
    } catch (error) {
      console.error('Error storing enrichment:', error);
      return {
        success: false,
        error: `Failed to store enrichment: ${error}`,
      };
    }
  }

  /**
   * Get enrichment data for a memory
   */
  async getEnrichment(memoryId: string): Promise<any | null> {
    try {
      await this.connect();
      const db = this.getDb();
      const collection = db.collection('memory_enrichment');

      const enrichment = await collection.findOne({ memoryId });
      return enrichment;
    } catch (error) {
      console.error('Error getting enrichment:', error);
      return null;
    }
  }

  /**
   * Update enrichment data
   */
  async updateEnrichment(
    memoryId: string,
    updates: Record<string, any>
  ): Promise<{ success: boolean; error?: string }> {
    try {
      await this.connect();
      const db = this.getDb();
      const collection = db.collection('memory_enrichment');

      await collection.updateOne(
        { memoryId },
        {
          $set: {
            ...updates,
            updatedAt: new Date(),
          },
        },
        { upsert: true }
      );

      return { success: true };
    } catch (error) {
      console.error('Error updating enrichment:', error);
      return {
        success: false,
        error: `Failed to update enrichment: ${error}`,
      };
    }
  }

  // ============================================
  // USER PREFERENCES
  // ============================================

  /**
   * Store user preferences
   */
  async storeUserPreferences(preferences: {
    userId: string;
    theme?: string;
    notifications?: {
      email?: boolean;
      push?: boolean;
      sms?: boolean;
      frequency?: string;
    };
    privacy?: {
      profileVisibility?: string;
      shareMemories?: boolean;
    };
    language?: string;
    timezone?: string;
  }): Promise<{ success: boolean; error?: string }> {
    try {
      await this.connect();
      const db = this.getDb();
      const collection = db.collection('user_preferences');

      await collection.updateOne(
        { userId: preferences.userId },
        {
          $set: {
            ...preferences,
            updatedAt: new Date(),
          },
          $setOnInsert: {
            createdAt: new Date(),
          },
        },
        { upsert: true }
      );

      return { success: true };
    } catch (error) {
      console.error('Error storing preferences:', error);
      return {
        success: false,
        error: `Failed to store preferences: ${error}`,
      };
    }
  }

  /**
   * Get user preferences
   */
  async getUserPreferences(userId: string): Promise<any | null> {
    try {
      await this.connect();
      const db = this.getDb();
      const collection = db.collection('user_preferences');

      const preferences = await collection.findOne({ userId });
      return preferences;
    } catch (error) {
      console.error('Error getting preferences:', error);
      return null;
    }
  }

  // ============================================
  // NOTIFICATIONS
  // ============================================

  /**
   * Create notification
   */
  async createNotification(notification: {
    userId: string;
    type: string;
    title: string;
    message: string;
    relatedMemoryId?: string;
    read?: boolean;
  }): Promise<{ success: boolean; id?: string; error?: string }> {
    try {
      await this.connect();
      const db = this.getDb();
      const collection = db.collection('notifications');

      const document = {
        ...notification,
        read: notification.read || false,
        createdAt: new Date(),
      };

      const result = await collection.insertOne(document);

      return {
        success: true,
        id: result.insertedId.toString(),
      };
    } catch (error) {
      console.error('Error creating notification:', error);
      return {
        success: false,
        error: `Failed to create notification: ${error}`,
      };
    }
  }

  /**
   * Get notifications for user
   */
  async getUserNotifications(
    userId: string,
    unreadOnly: boolean = false
  ): Promise<any[]> {
    try {
      await this.connect();
      const db = this.getDb();
      const collection = db.collection('notifications');

      const query: any = { userId };
      if (unreadOnly) {
        query.read = false;
      }

      const notifications = await collection
        .find(query)
        .sort({ createdAt: -1 })
        .limit(50)
        .toArray();

      return notifications;
    } catch (error) {
      console.error('Error getting notifications:', error);
      return [];
    }
  }

  /**
   * Mark notification as read
   */
  async markNotificationRead(notificationId: string): Promise<{ success: boolean }> {
    try {
      await this.connect();
      const db = this.getDb();
      const collection = db.collection('notifications');

      await collection.updateOne(
        { _id: new ObjectId(notificationId) },
        { $set: { read: true, readAt: new Date() } }
      );

      return { success: true };
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return { success: false };
    }
  }

  // ============================================
  // ANALYTICS EVENTS
  // ============================================

  /**
   * Track analytics event
   */
  async trackEvent(event: {
    userId?: string;
    eventType: string;
    eventData?: Record<string, any>;
    sessionId?: string;
    deviceInfo?: {
      browser?: string;
      os?: string;
      device?: string;
    };
  }): Promise<{ success: boolean; error?: string }> {
    try {
      await this.connect();
      const db = this.getDb();
      const collection = db.collection('analytics_events');

      const document = {
        ...event,
        createdAt: new Date(),
      };

      await collection.insertOne(document);

      return { success: true };
    } catch (error) {
      console.error('Error tracking event:', error);
      return {
        success: false,
        error: `Failed to track event: ${error}`,
      };
    }
  }

  /**
   * Get analytics for user
   */
  async getUserAnalytics(
    userId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<any[]> {
    try {
      await this.connect();
      const db = this.getDb();
      const collection = db.collection('analytics_events');

      const query: any = { userId };
      if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) query.createdAt.$gte = startDate;
        if (endDate) query.createdAt.$lte = endDate;
      }

      const events = await collection
        .find(query)
        .sort({ createdAt: -1 })
        .toArray();

      return events;
    } catch (error) {
      console.error('Error getting analytics:', error);
      return [];
    }
  }

  // ============================================
  // CONTENT MODERATION
  // ============================================

  /**
   * Store moderation result
   */
  async storeModerationResult(moderation: {
    memoryId: string;
    status: string;
    flags?: string[];
    moderationResults?: {
      violence?: number;
      adult?: number;
      offensive?: number;
      [key: string]: number | undefined;
    };
    moderatedBy?: string;
    moderatorNotes?: string;
  }): Promise<{ success: boolean; id?: string; error?: string }> {
    try {
      await this.connect();
      const db = this.getDb();
      const collection = db.collection('content_moderation');

      const document = {
        ...moderation,
        createdAt: new Date(),
        reviewedAt: moderation.status === 'approved' || moderation.status === 'rejected'
          ? new Date()
          : null,
      };

      const result = await collection.insertOne(document);

      return {
        success: true,
        id: result.insertedId.toString(),
      };
    } catch (error) {
      console.error('Error storing moderation result:', error);
      return {
        success: false,
        error: `Failed to store moderation result: ${error}`,
      };
    }
  }

  /**
   * Get moderation result for memory
   */
  async getModerationResult(memoryId: string): Promise<any | null> {
    try {
      await this.connect();
      const db = this.getDb();
      const collection = db.collection('content_moderation');

      const result = await collection.findOne(
        { memoryId },
        { sort: { createdAt: -1 } }
      );

      return result;
    } catch (error) {
      console.error('Error getting moderation result:', error);
      return null;
    }
  }

  /**
   * Get pending moderation items
   */
  async getPendingModeration(limit: number = 10): Promise<any[]> {
    try {
      await this.connect();
      const db = this.getDb();
      const collection = db.collection('content_moderation');

      const pending = await collection
        .find({ status: 'pending' })
        .sort({ createdAt: 1 })
        .limit(limit)
        .toArray();

      return pending;
    } catch (error) {
      console.error('Error getting pending moderation:', error);
      return [];
    }
  }

  // ============================================
  // INDEXES
  // ============================================

  /**
   * Create recommended indexes for performance
   */
  async createIndexes(): Promise<void> {
    try {
      await this.connect();
      const db = this.getDb();

      // Memory enrichment indexes
      await db.collection('memory_enrichment').createIndex({ memoryId: 1 }, { unique: true });
      await db.collection('memory_enrichment').createIndex({ userId: 1 });

      // User preferences indexes
      await db.collection('user_preferences').createIndex({ userId: 1 }, { unique: true });

      // Notifications indexes
      await db.collection('notifications').createIndex({ userId: 1, createdAt: -1 });
      await db.collection('notifications').createIndex({ userId: 1, read: 1 });

      // Analytics indexes
      await db.collection('analytics_events').createIndex({ userId: 1, createdAt: -1 });
      await db.collection('analytics_events').createIndex({ eventType: 1, createdAt: -1 });

      // Content moderation indexes
      await db.collection('content_moderation').createIndex({ memoryId: 1 });
      await db.collection('content_moderation').createIndex({ status: 1, createdAt: 1 });

      console.log('MongoDB indexes created successfully');
    } catch (error) {
      console.error('Error creating indexes:', error);
    }
  }
}

// Export singleton instance
export const mongoService = new MongoDBService();

// Initialize indexes on startup (async)
if (Deno.env.get('MONGODB_URI')) {
  mongoService.createIndexes().catch(err => 
    console.error('Failed to create MongoDB indexes:', err)
  );
}
