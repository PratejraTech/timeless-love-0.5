/**
 * Middleware React Hooks
 * Frontend hooks for middleware operations
 * 
 * PRINCIPLES:
 * - Handle loading/error states
 * - No content transformation
 * - No retry logic for LLM operations
 * - Domain-neutral
 */

import { useState, useCallback, useEffect } from 'react';
import { createMiddlewareClient } from './client';
import {
  IngestEventRequest,
  IngestedEventResponse,
  FetchTimelineRequest,
  TimelineResponse,
  MatchMemoriesRequest,
  SimilarMemoriesResponse,
  ApiCallState,
  ResolvedIdentity
} from './types';

/**
 * Hook: Ingest Event
 * Submit a communication event
 */
export function useIngestEvent(accessToken: string) {
  const [state, setState] = useState<ApiCallState<IngestedEventResponse>>({
    status: 'idle'
  });

  const ingestEvent = useCallback(async (request: IngestEventRequest) => {
    setState({ status: 'loading' });

    const client = createMiddlewareClient(accessToken);
    const response = await client.ingestEvent(request);

    if (response.success && response.data) {
      setState({
        status: 'success',
        data: response.data
      });
      return response.data;
    } else {
      setState({
        status: 'error',
        error: response.error
      });
      throw new Error(response.error?.message || 'Failed to ingest event');
    }
  }, [accessToken]);

  const reset = useCallback(() => {
    setState({ status: 'idle' });
  }, []);

  return {
    ingestEvent,
    reset,
    ...state
  };
}

/**
 * Hook: Fetch Timeline
 * Load role-appropriate messages
 */
export function useFetchTimeline(
  accessToken: string,
  request: FetchTimelineRequest,
  autoFetch = true
) {
  const [state, setState] = useState<ApiCallState<TimelineResponse>>({
    status: 'idle'
  });

  const fetchTimeline = useCallback(async (overrideRequest?: FetchTimelineRequest) => {
    setState({ status: 'loading' });

    const client = createMiddlewareClient(accessToken);
    const response = await client.fetchTimeline(overrideRequest || request);

    if (response.success && response.data) {
      setState({
        status: 'success',
        data: response.data
      });
      return response.data;
    } else {
      setState({
        status: 'error',
        error: response.error
      });
      return null;
    }
  }, [accessToken, request]);

  const loadMore = useCallback(async () => {
    if (state.data?.pagination.next_cursor) {
      return fetchTimeline({
        ...request,
        cursor: state.data.pagination.next_cursor
      });
    }
  }, [state.data, request, fetchTimeline]);

  const refresh = useCallback(() => {
    return fetchTimeline();
  }, [fetchTimeline]);

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch) {
      fetchTimeline();
    }
  }, [autoFetch]); // Only run on mount

  return {
    fetchTimeline,
    loadMore,
    refresh,
    hasMore: state.data?.pagination.has_more || false,
    ...state
  };
}

/**
 * Hook: Find Similar Memories
 * Semantic memory search
 */
export function useFindSimilarMemories(accessToken: string) {
  const [state, setState] = useState<ApiCallState<SimilarMemoriesResponse>>({
    status: 'idle'
  });

  const findSimilarMemories = useCallback(async (request: MatchMemoriesRequest) => {
    setState({ status: 'loading' });

    const client = createMiddlewareClient(accessToken);
    const response = await client.findSimilarMemories(request);

    if (response.success && response.data) {
      setState({
        status: 'success',
        data: response.data
      });
      return response.data;
    } else {
      setState({
        status: 'error',
        error: response.error
      });
      return null;
    }
  }, [accessToken]);

  const reset = useCallback(() => {
    setState({ status: 'idle' });
  }, []);

  return {
    findSimilarMemories,
    reset,
    ...state
  };
}

/**
 * Hook: Resolve Identity
 * Get current user's resolved identity
 */
export function useResolvedIdentity(accessToken: string, autoFetch = true) {
  const [state, setState] = useState<ApiCallState<ResolvedIdentity>>({
    status: 'idle'
  });

  const resolveIdentity = useCallback(async () => {
    setState({ status: 'loading' });

    const client = createMiddlewareClient(accessToken);
    const response = await client.resolveIdentity();

    if (response.success && response.data) {
      setState({
        status: 'success',
        data: response.data
      });
      return response.data;
    } else {
      setState({
        status: 'error',
        error: response.error
      });
      return null;
    }
  }, [accessToken]);

  // Auto-fetch on mount
  useEffect(() => {
    if (autoFetch && accessToken) {
      resolveIdentity();
    }
  }, [autoFetch, accessToken]); // Only run when token changes

  return {
    resolveIdentity,
    identity: state.data,
    ...state
  };
}

/**
 * Hook: Combined Timeline with Pagination
 * Load timeline with infinite scroll support
 */
export function useInfiniteTimeline(
  accessToken: string,
  relationshipId: string
) {
  const [messages, setMessages] = useState<TimelineResponse['messages']>([]);
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTimeline = useCallback(async (reset = false) => {
    if (isLoading) return;
    if (!reset && !hasMore) return;

    setIsLoading(true);
    setError(null);

    try {
      const client = createMiddlewareClient(accessToken);
      const response = await client.fetchTimeline({
        relationship_id: relationshipId,
        cursor: reset ? undefined : cursor,
        limit: 20
      });

      if (response.success && response.data) {
        if (reset) {
          setMessages(response.data.messages);
        } else {
          setMessages(prev => [...prev, ...response.data!.messages]);
        }
        setCursor(response.data.pagination.next_cursor);
        setHasMore(response.data.pagination.has_more);
      } else {
        setError(response.error?.message || 'Failed to load timeline');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, relationshipId, cursor, hasMore, isLoading]);

  const refresh = useCallback(() => {
    setMessages([]);
    setCursor(undefined);
    setHasMore(true);
    return loadTimeline(true);
  }, [loadTimeline]);

  const loadMore = useCallback(() => {
    return loadTimeline(false);
  }, [loadTimeline]);

  // Initial load
  useEffect(() => {
    loadTimeline(true);
  }, [relationshipId]); // Only reload when relationship changes

  return {
    messages,
    loadMore,
    refresh,
    hasMore,
    isLoading,
    error
  };
}
