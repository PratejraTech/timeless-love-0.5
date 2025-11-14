/**
 * Middleware Types
 * Public API contracts for frontend-backend communication
 * 
 * PRINCIPLES:
 * - Frontend only accesses these types
 * - No internal engine schemas exposed
 * - All transformations happen in backend
 */

// ==========================================
// PUBLIC API REQUEST TYPES
// ==========================================

/**
 * POST /interactions
 * Submit a raw communication event
 */
export interface IngestEventRequest {
  // Required: Relationship context
  relationship_id: string;
  
  // Required: Target recipient's role profile
  to_role_profile_id: string;
  
  // Required: Raw message content
  body_text: string;
  
  // Optional: Event classification
  event_type?: 'message' | 'reflection' | 'future_letter' | 'memory' | 'moment';
  
  // Optional: Content categorization
  topic_tags?: string[];
  
  // Optional: Important points to preserve
  must_preserve_points?: string[];
  
  // Optional: Associated media
  media_ids?: string[];
  
  // Optional: Additional metadata
  metadata?: {
    delivery_date?: string;
    child_age_at_creation?: number;
    prompt_categories?: string[];
    [key: string]: any;
  };
}

/**
 * GET /timeline
 * Fetch role-appropriate messages
 */
export interface FetchTimelineRequest {
  // Required: Relationship context
  relationship_id: string;
  
  // Optional: Pagination
  cursor?: string;
  limit?: number;
  
  // Optional: Filtering
  event_type?: string;
  date_from?: string;
  date_to?: string;
}

/**
 * GET /memories/similar
 * Semantic memory search
 */
export interface MatchMemoriesRequest {
  // Required: Relationship context
  relationship_id: string;
  
  // Either source memory or query text (not both)
  source_memory_id?: string;
  query_text?: string;
  
  // Optional: Result limits
  limit?: number;
  similarity_threshold?: number;
}

// ==========================================
// PUBLIC API RESPONSE TYPES
// ==========================================

/**
 * Standard API Response Wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  metadata?: {
    timestamp: string;
    request_id: string;
  };
}

/**
 * API Error
 */
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

/**
 * Ingested Event Response
 */
export interface IngestedEventResponse {
  event_id: string;
  relationship_id: string;
  created_at: string;
  status: 'pending' | 'processed' | 'delivered' | 'scheduled';
  delivery_info?: {
    scheduled_for?: string;
    unlocks_at?: string;
    age_gate?: number;
  };
}

/**
 * Timeline Message
 * Already translated and role-appropriate
 */
export interface TimelineMessage {
  message_id: string;
  relationship_id: string;
  event_type: string;
  
  // Translated content (ready for display)
  display_text: string;
  
  // Message metadata
  created_at: string;
  delivered_at?: string;
  
  // Sender info (resolved by backend)
  from_role: 'parent' | 'child';
  from_name: string;
  
  // Optional enrichments
  topic_tags?: string[];
  media_urls?: string[];
  emotional_tone?: string;
  
  // Engagement
  is_read: boolean;
  reactions?: Reaction[];
}

/**
 * Timeline Response
 */
export interface TimelineResponse {
  messages: TimelineMessage[];
  pagination: {
    next_cursor?: string;
    has_more: boolean;
    total_count: number;
  };
}

/**
 * Similar Memory Result
 */
export interface SimilarMemory {
  memory_id: string;
  relationship_id: string;
  
  // Display content
  snippet: string;
  full_text?: string;
  
  // Similarity metrics
  similarity_score: number;
  
  // Context
  created_at: string;
  topic_tags?: string[];
  from_role: 'parent' | 'child';
}

/**
 * Similar Memories Response
 */
export interface SimilarMemoriesResponse {
  results: SimilarMemory[];
  query_context: {
    query_text?: string;
    source_memory_id?: string;
  };
}

/**
 * Reaction (for engagement)
 */
export interface Reaction {
  reaction_id: string;
  emoji: string;
  from_role: 'parent' | 'child';
  created_at: string;
}

// ==========================================
// AUTHENTICATION TYPES
// ==========================================

/**
 * Auth Context
 * Attached to every request
 */
export interface AuthContext {
  person_id: string;
  access_token: string;
  
  // UI context (validated by backend)
  viewing_as?: 'parent' | 'child';
}

/**
 * Resolved Identity
 * Returned by auth validation
 */
export interface ResolvedIdentity {
  person_id: string;
  role_profile_id: string;
  role: 'parent' | 'child';
  display_name: string;
  
  // Validated relationships
  accessible_relationships: string[];
}

// ==========================================
// FRONTEND STATE TYPES
// ==========================================

/**
 * Loading State
 */
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

/**
 * API Call State
 */
export interface ApiCallState<T> {
  status: LoadingState;
  data?: T;
  error?: ApiError;
}
