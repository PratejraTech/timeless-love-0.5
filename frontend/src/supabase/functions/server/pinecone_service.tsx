// Pinecone Vector Database Service for AI-powered memory search and enrichment

interface PineconeVector {
  id: string;
  values: number[];
  metadata?: Record<string, any>;
}

interface PineconeQueryResult {
  matches: Array<{
    id: string;
    score: number;
    metadata?: Record<string, any>;
  }>;
}

class PineconeService {
  private apiKey: string;
  private environment: string;
  private indexName: string;
  private indexHost: string;

  constructor() {
    this.apiKey = Deno.env.get('PINECONE_API_KEY') || '';
    this.environment = Deno.env.get('PINECONE_ENVIRONMENT') || '';
    this.indexName = Deno.env.get('PINECONE_INDEX_NAME') || 'timeless-love-memories';
    // Pinecone serverless uses a different host format
    this.indexHost = Deno.env.get('PINECONE_INDEX_HOST') || `${this.indexName}-${this.environment}.svc.pinecone.io`;
  }

  /**
   * Generate embedding vector from text using a simple hash-based approach
   * In production, you would use OpenAI embeddings or similar
   */
  private generateEmbedding(text: string): number[] {
    // This is a placeholder. In production, use:
    // - OpenAI embeddings API
    // - Google Vertex AI embeddings
    // - Cohere embeddings
    // For now, create a simple 384-dimensional vector (common size)
    const dimension = 384;
    const vector = new Array(dimension).fill(0);
    
    // Simple hash-based vector generation (NOT suitable for production)
    for (let i = 0; i < text.length; i++) {
      const charCode = text.charCodeAt(i);
      const index = charCode % dimension;
      vector[index] += Math.sin(charCode) * 0.1;
    }
    
    // Normalize
    const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    return vector.map(val => val / (magnitude || 1));
  }

  /**
   * Upsert memory embedding to Pinecone
   */
  async upsertMemory(memory: {
    id: string;
    userId: string;
    title: string;
    description: string;
    tags: string[];
    releaseDate: string;
    emotionalTone?: string;
    ageAppropriate?: boolean;
  }): Promise<{ success: boolean; error?: string }> {
    try {
      if (!this.apiKey) {
        console.warn('Pinecone API key not configured, skipping vector upsert');
        return { success: true }; // Don't fail if Pinecone not configured
      }

      // Generate text for embedding
      const text = `${memory.title} ${memory.description} ${memory.tags.join(' ')}`;
      const embedding = this.generateEmbedding(text);

      const vector: PineconeVector = {
        id: memory.id,
        values: embedding,
        metadata: {
          userId: memory.userId,
          title: memory.title,
          description: memory.description,
          tags: memory.tags,
          releaseDate: memory.releaseDate,
          emotionalTone: memory.emotionalTone || '',
          ageAppropriate: memory.ageAppropriate || true,
          createdAt: new Date().toISOString(),
        },
      };

      const response = await fetch(
        `https://${this.indexHost}/vectors/upsert`,
        {
          method: 'POST',
          headers: {
            'Api-Key': this.apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            vectors: [vector],
            namespace: memory.userId, // Use userId as namespace for data isolation
          }),
        }
      );

      if (!response.ok) {
        const error = await response.text();
        console.error('Pinecone upsert error:', error);
        return {
          success: false,
          error: `Pinecone upsert failed: ${error}`,
        };
      }

      console.log(`Memory ${memory.id} indexed in Pinecone`);
      return { success: true };
    } catch (error) {
      console.error('Error upserting to Pinecone:', error);
      return {
        success: false,
        error: `Failed to upsert to Pinecone: ${error}`,
      };
    }
  }

  /**
   * Search for similar memories using vector similarity
   */
  async searchSimilarMemories(
    userId: string,
    query: string,
    topK: number = 5
  ): Promise<{ success: boolean; results?: any[]; error?: string }> {
    try {
      if (!this.apiKey) {
        console.warn('Pinecone API key not configured, skipping vector search');
        return { success: true, results: [] };
      }

      const queryEmbedding = this.generateEmbedding(query);

      const response = await fetch(
        `https://${this.indexHost}/query`,
        {
          method: 'POST',
          headers: {
            'Api-Key': this.apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            vector: queryEmbedding,
            topK,
            namespace: userId,
            includeMetadata: true,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.text();
        console.error('Pinecone query error:', error);
        return {
          success: false,
          error: `Pinecone query failed: ${error}`,
        };
      }

      const data: PineconeQueryResult = await response.json();

      return {
        success: true,
        results: data.matches.map(match => ({
          memoryId: match.id,
          score: match.score,
          metadata: match.metadata,
        })),
      };
    } catch (error) {
      console.error('Error querying Pinecone:', error);
      return {
        success: false,
        error: `Failed to query Pinecone: ${error}`,
      };
    }
  }

  /**
   * Delete memory from Pinecone index
   */
  async deleteMemory(
    userId: string,
    memoryId: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      if (!this.apiKey) {
        console.warn('Pinecone API key not configured, skipping vector delete');
        return { success: true };
      }

      const response = await fetch(
        `https://${this.indexHost}/vectors/delete`,
        {
          method: 'POST',
          headers: {
            'Api-Key': this.apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ids: [memoryId],
            namespace: userId,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.text();
        console.error('Pinecone delete error:', error);
        return {
          success: false,
          error: `Pinecone delete failed: ${error}`,
        };
      }

      console.log(`Memory ${memoryId} deleted from Pinecone`);
      return { success: true };
    } catch (error) {
      console.error('Error deleting from Pinecone:', error);
      return {
        success: false,
        error: `Failed to delete from Pinecone: ${error}`,
      };
    }
  }

  /**
   * Get recommendations based on child's interests and age
   */
  async getRecommendations(
    userId: string,
    childAge: number,
    interests: string[]
  ): Promise<{ success: boolean; results?: any[]; error?: string }> {
    try {
      if (!this.apiKey) {
        console.warn('Pinecone API key not configured, skipping recommendations');
        return { success: true, results: [] };
      }

      // Create query from interests
      const query = interests.join(' ');
      const queryEmbedding = this.generateEmbedding(query);

      const response = await fetch(
        `https://${this.indexHost}/query`,
        {
          method: 'POST',
          headers: {
            'Api-Key': this.apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            vector: queryEmbedding,
            topK: 10,
            namespace: userId,
            includeMetadata: true,
            filter: {
              ageAppropriate: { $eq: true },
            },
          }),
        }
      );

      if (!response.ok) {
        const error = await response.text();
        console.error('Pinecone recommendations error:', error);
        return {
          success: false,
          error: `Pinecone recommendations failed: ${error}`,
        };
      }

      const data: PineconeQueryResult = await response.json();

      return {
        success: true,
        results: data.matches.map(match => ({
          memoryId: match.id,
          score: match.score,
          metadata: match.metadata,
        })),
      };
    } catch (error) {
      console.error('Error getting recommendations from Pinecone:', error);
      return {
        success: false,
        error: `Failed to get recommendations: ${error}`,
      };
    }
  }

  /**
   * Batch upsert multiple memories
   */
  async batchUpsertMemories(
    memories: Array<{
      id: string;
      userId: string;
      title: string;
      description: string;
      tags: string[];
      releaseDate: string;
      emotionalTone?: string;
      ageAppropriate?: boolean;
    }>
  ): Promise<{ success: boolean; error?: string }> {
    try {
      if (!this.apiKey) {
        console.warn('Pinecone API key not configured, skipping batch upsert');
        return { success: true };
      }

      const vectors: PineconeVector[] = memories.map(memory => {
        const text = `${memory.title} ${memory.description} ${memory.tags.join(' ')}`;
        const embedding = this.generateEmbedding(text);

        return {
          id: memory.id,
          values: embedding,
          metadata: {
            userId: memory.userId,
            title: memory.title,
            description: memory.description,
            tags: memory.tags,
            releaseDate: memory.releaseDate,
            emotionalTone: memory.emotionalTone || '',
            ageAppropriate: memory.ageAppropriate || true,
            createdAt: new Date().toISOString(),
          },
        };
      });

      // Group by userId (namespace) since we need to upsert per namespace
      const groupedByUser = vectors.reduce((acc, vector) => {
        const userId = vector.metadata?.userId as string;
        if (!acc[userId]) acc[userId] = [];
        acc[userId].push(vector);
        return acc;
      }, {} as Record<string, PineconeVector[]>);

      for (const [userId, userVectors] of Object.entries(groupedByUser)) {
        const response = await fetch(
          `https://${this.indexHost}/vectors/upsert`,
          {
            method: 'POST',
            headers: {
              'Api-Key': this.apiKey,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              vectors: userVectors,
              namespace: userId,
            }),
          }
        );

        if (!response.ok) {
          const error = await response.text();
          console.error(`Pinecone batch upsert error for user ${userId}:`, error);
        }
      }

      console.log(`Batch indexed ${memories.length} memories in Pinecone`);
      return { success: true };
    } catch (error) {
      console.error('Error batch upserting to Pinecone:', error);
      return {
        success: false,
        error: `Failed to batch upsert to Pinecone: ${error}`,
      };
    }
  }
}

// Export singleton instance
export const pineconeService = new PineconeService();
