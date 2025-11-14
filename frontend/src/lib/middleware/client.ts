/**
 * Middleware Client
 * Frontend-only API client for backend communication
 * 
 * PRINCIPLES:
 * - Only uses public API contracts
 * - No direct engine access
 * - No content transformation
 * - Handles loading/error states
 * - Domain-neutral
 */

import {
  ApiResponse,
  IngestEventRequest,
  IngestedEventResponse,
  FetchTimelineRequest,
  TimelineResponse,
  MatchMemoriesRequest,
  SimilarMemoriesResponse,
  ResolvedIdentity,
  ApiError
} from './types';

/**
 * Middleware API Client
 */
export class MiddlewareClient {
  private baseUrl: string;
  private accessToken: string;

  constructor(baseUrl: string = '/api/middleware', accessToken: string) {
    this.baseUrl = baseUrl;
    this.accessToken = accessToken;
  }

  /**
   * Set access token (for auth refresh)
   */
  setAccessToken(token: string) {
    this.accessToken = token;
  }

  /**
   * POST /interactions
   * Submit a communication event
   * 
   * Frontend provides:
   * - relationship_id
   * - to_role_profile_id
   * - body_text
   * - optional metadata
   * 
   * Backend determines:
   * - direction (A_TO_B, B_TO_A)
   * - roles
   * - translation
   * - validation
   */
  async ingestEvent(
    request: IngestEventRequest
  ): Promise<ApiResponse<IngestedEventResponse>> {
    try {
      const response = await fetch(`${this.baseUrl}/interactions`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(request)
      });

      return this.handleResponse<IngestedEventResponse>(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * GET /timeline
   * Fetch role-appropriate messages
   * 
   * Frontend provides:
   * - relationship_id
   * - pagination cursors
   * 
   * Backend determines:
   * - viewer role (from auth)
   * - unlock/age gating
   * - translation direction
   * - content filtering
   */
  async fetchTimeline(
    request: FetchTimelineRequest
  ): Promise<ApiResponse<TimelineResponse>> {
    try {
      const params = new URLSearchParams();
      params.append('relationship_id', request.relationship_id);
      
      if (request.cursor) params.append('cursor', request.cursor);
      if (request.limit) params.append('limit', request.limit.toString());
      if (request.event_type) params.append('event_type', request.event_type);
      if (request.date_from) params.append('date_from', request.date_from);
      if (request.date_to) params.append('date_to', request.date_to);

      const response = await fetch(
        `${this.baseUrl}/timeline?${params.toString()}`,
        {
          method: 'GET',
          headers: this.getHeaders()
        }
      );

      return this.handleResponse<TimelineResponse>(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * GET /memories/similar
   * Semantic memory search
   * 
   * Frontend provides:
   * - relationship_id
   * - source_memory_id OR query_text
   * 
   * Backend determines:
   * - embeddings computation
   * - similarity ranking
   * - content translation
   * - access permissions
   */
  async findSimilarMemories(
    request: MatchMemoriesRequest
  ): Promise<ApiResponse<SimilarMemoriesResponse>> {
    try {
      const params = new URLSearchParams();
      params.append('relationship_id', request.relationship_id);
      
      if (request.source_memory_id) {
        params.append('source_memory_id', request.source_memory_id);
      } else if (request.query_text) {
        params.append('query_text', request.query_text);
      }
      
      if (request.limit) params.append('limit', request.limit.toString());
      if (request.similarity_threshold) {
        params.append('similarity_threshold', request.similarity_threshold.toString());
      }

      const response = await fetch(
        `${this.baseUrl}/memories/similar?${params.toString()}`,
        {
          method: 'GET',
          headers: this.getHeaders()
        }
      );

      return this.handleResponse<SimilarMemoriesResponse>(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * GET /auth/identity
   * Resolve current user identity
   * (Internal helper, not in public API surface but needed for auth)
   */
  async resolveIdentity(): Promise<ApiResponse<ResolvedIdentity>> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/identity`, {
        method: 'GET',
        headers: this.getHeaders()
      });

      return this.handleResponse<ResolvedIdentity>(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * Private: Get request headers
   */
  private getHeaders(): HeadersInit {
    return {
      'Authorization': `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json',
      'X-Client-Version': '1.0.0'
    };
  }

  /**
   * Private: Handle successful response
   */
  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        error: {
          code: errorData.code || `HTTP_${response.status}`,
          message: errorData.message || response.statusText,
          details: errorData.details
        }
      };
    }

    const data = await response.json();
    return {
      success: true,
      data: data.data || data,
      metadata: data.metadata
    };
  }

  /**
   * Private: Handle client-side errors
   */
  private handleError(error: any): ApiResponse<never> {
    return {
      success: false,
      error: {
        code: 'CLIENT_ERROR',
        message: error.message || 'An unexpected error occurred',
        details: { error }
      }
    };
  }
}

/**
 * Create middleware client instance
 */
export function createMiddlewareClient(accessToken: string): MiddlewareClient {
  return new MiddlewareClient('/api/middleware', accessToken);
}
