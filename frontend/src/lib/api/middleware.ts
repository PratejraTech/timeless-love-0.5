/**
 * API Middleware Layer
 * 
 * Core Principles:
 * - Frontend only accesses engine through this middleware
 * - No direct access to LangGraph, LLMs, DBs, embeddings, or internal schemas
 * - All requests include authenticated identity
 * - Uses only public API contracts
 * - Domain-neutral frontend
 * 
 * CRITICAL CONSTRAINTS:
 * ❌ NEVER call LLMs directly (OpenAI, Claude, local models, browser models)
 * ❌ NEVER construct internal engine state models
 * ❌ NEVER determine direction, domain, emotional profile, intent, safety tags
 * ❌ NEVER rewrite translations from engine
 * ❌ NEVER perform safety filtering (engine handles it)
 * ❌ NEVER fabricate engine-level IDs or role mappings
 * 
 * ✅ ONLY send clean, minimal, domain-neutral request bodies
 * ✅ ONLY render translations exactly as returned
 * ✅ ONLY handle loading/error states
 * ✅ ONLY provide UI formatting (never content transformation)
 */

import { projectId, publicAnonKey } from '../../utils/supabase/info';

// ============================================================================
// PUBLIC API CONTRACTS (BFF-defined)
// ============================================================================

/**
 * Interaction Event - submitted by frontend
 * 
 * REQUIREMENTS:
 * - Descriptive field names
 * - Domain-neutral content
 * - No UI-specific details
 * - No engine-internal fields
 * 
 * FORBIDDEN FIELDS:
 * ❌ direction (backend determines)
 * ❌ domain (backend determines)
 * ❌ translator_model (backend determines)
 * ❌ emotional_profile (backend determines)
 * ❌ intent (backend determines)
 * ❌ safety_tags (backend determines)
 * ❌ key_points (backend determines)
 * ❌ role mappings (backend determines)
 */
export interface InteractionEventRequest {
  // REQUIRED: Relationship context
  relationship_id: string;
  
  // REQUIRED: Target role profile
  to_role_profile_id: string;
  
  // REQUIRED: Raw, unmodified message content
  body_text: string;
  
  // OPTIONAL: Clean, minimal metadata
  metadata?: {
    // Simple event type classification
    event_type?: string;
    
    // User-provided topic tags only
    topic_tags?: string[];
    
    // Points user wants preserved (NOT AI-determined)
    must_preserve_points?: string[];
    
    // Media references (IDs only, not URLs)
    media_ids?: string[];
  };
}

/**
 * Validation: Ensure request complies with requirements
 */
function validateInteractionRequest(request: InteractionEventRequest): void {
  // Check for forbidden fields
  const forbiddenFields = [
    'direction',
    'domain',
    'translator_model',
    'emotional_profile',
    'intent',
    'safety_tags',
    'key_points',
    'role_mapping',
    'from_role',
    'translation_state',
    'embedding_vector',
  ];

  const requestKeys = Object.keys(request);
  const foundForbidden = requestKeys.filter(key => 
    forbiddenFields.some(forbidden => key.toLowerCase().includes(forbidden.toLowerCase()))
  );

  if (foundForbidden.length > 0) {
    throw new Error(
      `❌ FORBIDDEN FIELDS DETECTED: ${foundForbidden.join(', ')}. ` +
      `These fields must be determined by the backend. ` +
      `Frontend must only send: relationship_id, to_role_profile_id, body_text, metadata.`
    );
  }

  // Check for required fields
  if (!request.relationship_id) {
    throw new Error('relationship_id is required');
  }
  if (!request.to_role_profile_id) {
    throw new Error('to_role_profile_id is required');
  }
  if (!request.body_text || request.body_text.trim().length === 0) {
    throw new Error('body_text is required and cannot be empty');
  }

  // Validate body_text is not pre-processed
  // Warning if it looks like it's been translated or rewritten
  const suspiciousPatterns = [
    /\[TRANSLATED\]/i,
    /\[AI GENERATED\]/i,
    /\[REWRITTEN\]/i,
    /<translation>/i,
    /^(summarized|summary):/i,
  ];

  if (suspiciousPatterns.some(pattern => pattern.test(request.body_text))) {
    console.warn(
      '⚠️ WARNING: body_text appears to contain pre-processed content. ' +
      'Frontend must send raw, unmodified user input only.'
    );
  }
}

/**
 * Interaction Response - returned by backend
 */
export interface InteractionEventResponse {
  interaction_id: string;
  status: 'pending' | 'processed' | 'failed';
  created_at: string;
  translated_preview?: string;
}

/**
 * Timeline Message - role-appropriate, already-translated
 */
export interface TimelineMessage {
  message_id: string;
  content: string;
  created_at: string;
  from_role: string;
  to_role: string;
  metadata?: {
    emotion?: string;
    topics?: string[];
    media_urls?: string[];
  };
  unlock_status?: 'unlocked' | 'locked' | 'scheduled';
  unlock_date?: string;
}

/**
 * Timeline Request
 */
export interface TimelineRequest {
  relationship_id: string;
  cursor?: string;
  limit?: number;
}

/**
 * Timeline Response
 */
export interface TimelineResponse {
  messages: TimelineMessage[];
  next_cursor?: string;
  has_more: boolean;
}

/**
 * Memory Search Request
 */
export interface MemorySearchRequest {
  relationship_id: string;
  source_memory_id?: string;
  query_text?: string;
  limit?: number;
}

/**
 * Memory Match
 */
export interface MemoryMatch {
  memory_id: string;
  content: string;
  similarity_score: number;
  created_at: string;
  metadata?: {
    topics?: string[];
    emotions?: string[];
  };
}

/**
 * Memory Search Response
 */
export interface MemorySearchResponse {
  matches: MemoryMatch[];
  total_count: number;
}

/**
 * API Error Response
 */
export interface APIError {
  error: string;
  code: string;
  message: string;
  details?: any;
}

// ============================================================================
// MIDDLEWARE CLIENT
// ============================================================================

export class APIMiddleware {
  private baseUrl: string;
  private accessToken: string | null = null;

  constructor() {
    // Use environment variable to switch between Supabase and Python backend
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
    if (apiBaseUrl) {
      this.baseUrl = apiBaseUrl;
    } else {
      // Fallback to Supabase for compatibility
      this.baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d`;
    }
  }

  /**
   * Set authentication token
   * Must be called before any API operations
   */
  setAuth(token: string) {
    this.accessToken = token;
  }

  /**
   * Clear authentication
   */
  clearAuth() {
    this.accessToken = null;
  }

  /**
   * Get headers for authenticated requests
   */
  private getHeaders(): HeadersInit {
    if (!this.accessToken) {
      throw new Error('Authentication required. Call setAuth() first.');
    }

    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.accessToken}`,
    };
  }

  /**
   * Handle API errors
   */
  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error: APIError = await response.json().catch(() => ({
        error: 'API Error',
        code: 'UNKNOWN_ERROR',
        message: `Request failed with status ${response.status}`,
      }));
      
      throw new Error(error.message || 'API request failed');
    }

    return response.json();
  }

  // ==========================================================================
  // PUBLIC API OPERATIONS (3 operations only)
  // ==========================================================================

  /**
   * POST /interactions
   * 
   * Submit a raw communication event
   * Backend resolves: direction, role, domain, translator, schema
   * Frontend provides: only raw data and relationship context
   */
  async submitInteraction(
    request: InteractionEventRequest
  ): Promise<InteractionEventResponse> {
    // Validate request
    validateInteractionRequest(request);

    const response = await fetch(`${this.baseUrl}/interactions`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(request),
    });

    return this.handleResponse<InteractionEventResponse>(response);
  }

  /**
   * GET /timeline
   * 
   * Fetch role-appropriate, already-translated messages
   * Backend resolves: viewer role, unlock/age gating, translation
   * Frontend provides: only relationship and pagination
   */
  async fetchTimeline(
    request: TimelineRequest
  ): Promise<TimelineResponse> {
    const params = new URLSearchParams({
      relationship_id: request.relationship_id,
      ...(request.cursor && { cursor: request.cursor }),
      ...(request.limit && { limit: request.limit.toString() }),
    });

    const response = await fetch(`${this.baseUrl}/timeline?${params}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse<TimelineResponse>(response);
  }

  /**
   * GET /memories/similar
   * 
   * Semantic RAG-based memory search
   * Backend resolves: embeddings, generative models, re-ranking
   * Frontend provides: only query context
   */
  async searchMemories(
    request: MemorySearchRequest
  ): Promise<MemorySearchResponse> {
    const params = new URLSearchParams({
      relationship_id: request.relationship_id,
      ...(request.source_memory_id && { source_memory_id: request.source_memory_id }),
      ...(request.query_text && { query_text: request.query_text }),
      ...(request.limit && { limit: request.limit.toString() }),
    });

    const response = await fetch(`${this.baseUrl}/memories/similar?${params}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleResponse<MemorySearchResponse>(response);
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

export const apiMiddleware = new APIMiddleware();

// ============================================================================
// HELPER HOOKS (React)
// ============================================================================

import { useState, useEffect } from 'react';

/**
 * Hook to initialize API middleware with auth token
 */
export function useAPIAuth(accessToken: string | null) {
  useEffect(() => {
    if (accessToken) {
      apiMiddleware.setAuth(accessToken);
    } else {
      apiMiddleware.clearAuth();
    }
  }, [accessToken]);
}

/**
 * Hook to submit interaction with loading/error states
 */
export function useSubmitInteraction() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (request: InteractionEventRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiMiddleware.submitInteraction(request);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit interaction';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { submit, isLoading, error };
}

/**
 * Hook to fetch timeline with loading/error states
 */
export function useFetchTimeline(request: TimelineRequest) {
  const [data, setData] = useState<TimelineResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiMiddleware.fetchTimeline(request);
      setData(response);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch timeline';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [request.relationship_id, request.cursor]);

  return { data, isLoading, error, refetch: fetch };
}

/**
 * Hook to search memories with loading/error states
 */
export function useSearchMemories() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = async (request: MemorySearchRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await apiMiddleware.searchMemories(request);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search memories';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { search, isLoading, error };
}