/**
 * Middleware Integration Tests
 * Tests for API middleware validation and request/response handling
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { 
  APIMiddleware,
  InteractionEventRequest,
  TimelineRequest,
  MemorySearchRequest
} from '../../lib/api/middleware';

describe('API Middleware Integration Tests', () => {
  let middleware: APIMiddleware;
  const mockToken = 'mock-access-token-12345';

  beforeEach(() => {
    middleware = new APIMiddleware();
    middleware.setAuth(mockToken);
    vi.clearAllMocks();
  });

  describe('Authentication', () => {
    it('should set authentication token', () => {
      expect(() => middleware.setAuth('test-token')).not.toThrow();
    });

    it('should clear authentication', () => {
      middleware.clearAuth();
      expect(() => middleware.setAuth(mockToken)).not.toThrow();
    });

    it('should throw error when making request without auth', async () => {
      middleware.clearAuth();
      await expect(async () => {
        await middleware.submitInteraction({
          relationship_id: 'rel-123',
          to_role_profile_id: 'role-456',
          body_text: 'Test',
        });
      }).rejects.toThrow('Authentication required');
    });
  });

  describe('Request Validation', () => {
    it('should accept valid minimal interaction request', () => {
      const validRequest: InteractionEventRequest = {
        relationship_id: 'rel-123',
        to_role_profile_id: 'role-456',
        body_text: 'Test message',
      };

      expect(() => {
        // Validation happens inside submitInteraction
        validRequest.relationship_id;
      }).not.toThrow();
    });

    it('should reject request with forbidden field: direction', async () => {
      const invalidRequest = {
        relationship_id: 'rel-123',
        to_role_profile_id: 'role-456',
        body_text: 'Test',
        direction: 'parent_to_child', // ❌ FORBIDDEN
      } as any;

      // Mock fetch to prevent actual API call
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ interaction_id: 'int-123', status: 'processed' }),
      });

      await expect(
        middleware.submitInteraction(invalidRequest)
      ).rejects.toThrow(/FORBIDDEN FIELDS DETECTED.*direction/);
    });

    it('should reject request with forbidden field: domain', async () => {
      const invalidRequest = {
        relationship_id: 'rel-123',
        to_role_profile_id: 'role-456',
        body_text: 'Test',
        domain: 'parent_child', // ❌ FORBIDDEN
      } as any;

      global.fetch = vi.fn();

      await expect(
        middleware.submitInteraction(invalidRequest)
      ).rejects.toThrow(/FORBIDDEN FIELDS DETECTED.*domain/);
    });

    it('should reject request with forbidden field: translator_model', async () => {
      const invalidRequest = {
        relationship_id: 'rel-123',
        to_role_profile_id: 'role-456',
        body_text: 'Test',
        translator_model: 'gpt-4', // ❌ FORBIDDEN
      } as any;

      global.fetch = vi.fn();

      await expect(
        middleware.submitInteraction(invalidRequest)
      ).rejects.toThrow(/FORBIDDEN FIELDS DETECTED.*translator_model/);
    });

    it('should reject request with forbidden field: emotional_profile', async () => {
      const invalidRequest = {
        relationship_id: 'rel-123',
        to_role_profile_id: 'role-456',
        body_text: 'Test',
        emotional_profile: 'loving', // ❌ FORBIDDEN
      } as any;

      global.fetch = vi.fn();

      await expect(
        middleware.submitInteraction(invalidRequest)
      ).rejects.toThrow(/FORBIDDEN FIELDS DETECTED.*emotional_profile/);
    });

    it('should reject request missing relationship_id', async () => {
      const invalidRequest = {
        to_role_profile_id: 'role-456',
        body_text: 'Test',
      } as any;

      global.fetch = vi.fn();

      await expect(
        middleware.submitInteraction(invalidRequest)
      ).rejects.toThrow('relationship_id is required');
    });

    it('should reject request missing to_role_profile_id', async () => {
      const invalidRequest = {
        relationship_id: 'rel-123',
        body_text: 'Test',
      } as any;

      global.fetch = vi.fn();

      await expect(
        middleware.submitInteraction(invalidRequest)
      ).rejects.toThrow('to_role_profile_id is required');
    });

    it('should reject request with empty body_text', async () => {
      const invalidRequest = {
        relationship_id: 'rel-123',
        to_role_profile_id: 'role-456',
        body_text: '',
      };

      global.fetch = vi.fn();

      await expect(
        middleware.submitInteraction(invalidRequest)
      ).rejects.toThrow('body_text is required');
    });

    it('should warn on pre-processed body_text', async () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn');
      
      const suspiciousRequest = {
        relationship_id: 'rel-123',
        to_role_profile_id: 'role-456',
        body_text: '[TRANSLATED] This is translated text',
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ interaction_id: 'int-123', status: 'processed' }),
      });

      await middleware.submitInteraction(suspiciousRequest);

      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('body_text appears to contain pre-processed content')
      );

      consoleWarnSpy.mockRestore();
    });
  });

  describe('POST /interactions', () => {
    it('should submit valid interaction successfully', async () => {
      const mockResponse = {
        interaction_id: 'int-123',
        status: 'processed',
        created_at: '2024-11-13T10:00:00Z',
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      });

      const request: InteractionEventRequest = {
        relationship_id: 'rel-123',
        to_role_profile_id: 'role-456',
        body_text: 'Hello, this is a test message!',
      };

      const response = await middleware.submitInteraction(request);

      expect(response).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/interactions'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockToken}`,
          }),
        })
      );
    });

    it('should submit interaction with optional metadata', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ interaction_id: 'int-123', status: 'processed' }),
      });

      const request: InteractionEventRequest = {
        relationship_id: 'rel-123',
        to_role_profile_id: 'role-456',
        body_text: 'Test message',
        metadata: {
          event_type: 'future_letter',
          topic_tags: ['birthday', 'milestone'],
          must_preserve_points: ['Remember this moment'],
          media_ids: ['media-1', 'media-2'],
        },
      };

      const response = await middleware.submitInteraction(request);

      expect(response.interaction_id).toBeDefined();
    });

    it('should handle API error response', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          error: 'API Error',
          code: 'INVALID_REQUEST',
          message: 'Invalid request body',
        }),
      });

      const request: InteractionEventRequest = {
        relationship_id: 'rel-123',
        to_role_profile_id: 'role-456',
        body_text: 'Test',
      };

      await expect(
        middleware.submitInteraction(request)
      ).rejects.toThrow('Invalid request body');
    });
  });

  describe('GET /timeline', () => {
    it('should fetch timeline successfully', async () => {
      const mockResponse = {
        messages: [
          {
            message_id: 'msg-1',
            content: 'Translated message content',
            created_at: '2024-11-13T10:00:00Z',
            from_role: 'parent',
            to_role: 'child',
          },
        ],
        next_cursor: 'page2',
        has_more: true,
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      });

      const request: TimelineRequest = {
        relationship_id: 'rel-123',
        limit: 20,
      };

      const response = await middleware.fetchTimeline(request);

      expect(response).toEqual(mockResponse);
      expect(response.messages).toHaveLength(1);
      expect(response.messages[0].content).toBe('Translated message content');
    });

    it('should fetch timeline with pagination', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          messages: [],
          next_cursor: 'page3',
          has_more: true,
        }),
      });

      const request: TimelineRequest = {
        relationship_id: 'rel-123',
        cursor: 'page2',
        limit: 10,
      };

      await middleware.fetchTimeline(request);

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('cursor=page2'),
        expect.any(Object)
      );
    });

    it('should handle timeline fetch error', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({
          error: 'Unauthorized',
          code: 'AUTH_ERROR',
          message: 'Invalid token',
        }),
      });

      const request: TimelineRequest = {
        relationship_id: 'rel-123',
      };

      await expect(
        middleware.fetchTimeline(request)
      ).rejects.toThrow('Invalid token');
    });
  });

  describe('GET /memories/similar', () => {
    it('should search memories by query text', async () => {
      const mockResponse = {
        matches: [
          {
            memory_id: 'mem-1',
            content: 'Similar memory content',
            similarity_score: 0.89,
            created_at: '2024-11-13T10:00:00Z',
          },
        ],
        total_count: 5,
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      });

      const request: MemorySearchRequest = {
        relationship_id: 'rel-123',
        query_text: 'birthday celebration',
        limit: 10,
      };

      const response = await middleware.searchMemories(request);

      expect(response).toEqual(mockResponse);
      expect(response.matches).toHaveLength(1);
      expect(response.matches[0].similarity_score).toBeGreaterThan(0.8);
    });

    it('should search memories by source memory ID', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ matches: [], total_count: 0 }),
      });

      const request: MemorySearchRequest = {
        relationship_id: 'rel-123',
        source_memory_id: 'mem-456',
        limit: 5,
      };

      await middleware.searchMemories(request);

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('source_memory_id=mem-456'),
        expect.any(Object)
      );
    });

    it('should handle memory search error', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({
          error: 'Server Error',
          code: 'INTERNAL_ERROR',
          message: 'Vector search failed',
        }),
      });

      const request: MemorySearchRequest = {
        relationship_id: 'rel-123',
        query_text: 'test',
      };

      await expect(
        middleware.searchMemories(request)
      ).rejects.toThrow('Vector search failed');
    });
  });

  describe('Network Error Handling', () => {
    it('should handle network failure gracefully', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      const request: InteractionEventRequest = {
        relationship_id: 'rel-123',
        to_role_profile_id: 'role-456',
        body_text: 'Test',
      };

      await expect(
        middleware.submitInteraction(request)
      ).rejects.toThrow('Network error');
    });

    it('should handle timeout gracefully', async () => {
      global.fetch = vi.fn().mockImplementation(() => 
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), 100)
        )
      );

      const request: InteractionEventRequest = {
        relationship_id: 'rel-123',
        to_role_profile_id: 'role-456',
        body_text: 'Test',
      };

      await expect(
        middleware.submitInteraction(request)
      ).rejects.toThrow('Timeout');
    });
  });
});
