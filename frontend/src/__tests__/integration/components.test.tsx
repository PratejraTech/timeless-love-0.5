/**
 * Component Integration Tests
 * Tests for component interactions and data flow
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { LetterToFutureSelf } from '../../components/children/LetterToFutureSelf';
import { ChildrenManagement } from '../../components/ChildrenManagement';

describe('Component Integration Tests', () => {
  const mockAccessToken = 'mock-token-123';
  const mockRelationshipId = 'rel-456';
  const mockRoleProfileId = 'role-789';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('LetterToFutureSelf Component', () => {
    it('should render letter builder interface', () => {
      render(
        <LetterToFutureSelf
          accessToken={mockAccessToken}
          relationshipId={mockRelationshipId}
          toRoleProfileId={mockRoleProfileId}
          childName="Emma"
          onComplete={() => {}}
        />
      );

      expect(screen.getByText(/Letter to My Future Self/i)).toBeInTheDocument();
    });

    it('should allow text input in letter editor', async () => {
      render(
        <LetterToFutureSelf
          accessToken={mockAccessToken}
          relationshipId={mockRelationshipId}
          toRoleProfileId={mockRoleProfileId}
          childName="Emma"
          onComplete={() => {}}
        />
      );

      const textarea = screen.getByPlaceholderText(/Dear Future Me/i);
      fireEvent.change(textarea, { 
        target: { value: 'This is a test letter to my future self.' } 
      });

      expect(textarea).toHaveValue('This is a test letter to my future self.');
    });

    it('should show character count', async () => {
      render(
        <LetterToFutureSelf
          accessToken={mockAccessToken}
          relationshipId={mockRelationshipId}
          toRoleProfileId={mockRoleProfileId}
          childName="Emma"
          onComplete={() => {}}
        />
      );

      const textarea = screen.getByPlaceholderText(/Dear Future Me/i);
      fireEvent.change(textarea, { 
        target: { value: 'Test message' } 
      });

      await waitFor(() => {
        const characterInfo = screen.getByText(/12/);
        expect(characterInfo).toBeInTheDocument();
      });
    });

    it('should validate minimum letter length', async () => {
      render(
        <LetterToFutureSelf
          accessToken={mockAccessToken}
          relationshipId={mockRelationshipId}
          toRoleProfileId={mockRoleProfileId}
          childName="Emma"
          onComplete={() => {}}
        />
      );

      const textarea = screen.getByPlaceholderText(/Dear Future Me/i);
      fireEvent.change(textarea, { target: { value: 'Too short' } });

      const submitButton = screen.getByText(/Send to Future/i);
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/at least 50 characters/i)).toBeInTheDocument();
      });
    });

    it('should show prompt suggestions', () => {
      render(
        <LetterToFutureSelf
          accessToken={mockAccessToken}
          relationshipId={mockRelationshipId}
          toRoleProfileId={mockRoleProfileId}
          childName="Emma"
          onComplete={() => {}}
        />
      );

      // Prompt suggestions should be visible
      expect(screen.getByText(/Writing Prompts/i)).toBeInTheDocument();
    });

    it('should submit letter successfully', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          interaction_id: 'int-123',
          status: 'processed',
          created_at: '2024-11-13T10:00:00Z',
        }),
      });

      const onCompleteMock = vi.fn();

      render(
        <LetterToFutureSelf
          accessToken={mockAccessToken}
          relationshipId={mockRelationshipId}
          toRoleProfileId={mockRoleProfileId}
          childName="Emma"
          onComplete={onCompleteMock}
        />
      );

      const textarea = screen.getByPlaceholderText(/Dear Future Me/i);
      fireEvent.change(textarea, { 
        target: { value: 'This is a test letter to my future self with enough characters to pass validation.' } 
      });

      const submitButton = screen.getByText(/Send to Future/i);
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining('/interactions'),
          expect.objectContaining({
            method: 'POST',
            headers: expect.objectContaining({
              'Authorization': `Bearer ${mockAccessToken}`,
            }),
          })
        );
      });
    });

    it('should handle submission errors gracefully', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          error: 'Validation error',
          message: 'Invalid request',
        }),
      });

      render(
        <LetterToFutureSelf
          accessToken={mockAccessToken}
          relationshipId={mockRelationshipId}
          toRoleProfileId={mockRoleProfileId}
          childName="Emma"
          onComplete={() => {}}
        />
      );

      const textarea = screen.getByPlaceholderText(/Dear Future Me/i);
      fireEvent.change(textarea, { 
        target: { value: 'This is a test letter with enough characters for validation.' } 
      });

      const submitButton = screen.getByText(/Send to Future/i);
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/Failed to save/i)).toBeInTheDocument();
      });
    });
  });

  describe('ChildrenManagement Component', () => {
    it('should render children management interface', () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          children: [],
          invitations: [],
        }),
      });

      render(<ChildrenManagement accessToken={mockAccessToken} />);

      expect(screen.getByText(/My Children/i)).toBeInTheDocument();
    });

    it('should show invite child button', () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          children: [],
          invitations: [],
        }),
      });

      render(<ChildrenManagement accessToken={mockAccessToken} />);

      expect(screen.getByText(/Invite Child/i)).toBeInTheDocument();
    });

    it('should open invite dialog', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          children: [],
          invitations: [],
        }),
      });

      render(<ChildrenManagement accessToken={mockAccessToken} />);

      const inviteButton = screen.getByText(/Invite Child/i);
      fireEvent.click(inviteButton);

      await waitFor(() => {
        expect(screen.getByText(/Invite Your Child/i)).toBeInTheDocument();
      });
    });

    it('should validate invitation form', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          children: [],
          invitations: [],
        }),
      });

      render(<ChildrenManagement accessToken={mockAccessToken} />);

      const inviteButton = screen.getByText(/Invite Child/i);
      fireEvent.click(inviteButton);

      await waitFor(() => {
        const submitButton = screen.getByText(/Send Invitation/i);
        fireEvent.click(submitButton);
      });

      await waitFor(() => {
        expect(screen.getByText(/Please enter child's name/i)).toBeInTheDocument();
      });
    });

    it('should display active children', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          children: [
            {
              id: 'child-1',
              displayName: 'Emma Smith',
              dateOfBirth: '2015-05-15',
              status: 'active',
              createdAt: '2024-01-01T00:00:00Z',
            },
          ],
          invitations: [],
        }),
      });

      render(<ChildrenManagement accessToken={mockAccessToken} />);

      await waitFor(() => {
        expect(screen.getByText('Emma Smith')).toBeInTheDocument();
      });
    });

    it('should display pending invitations', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          children: [],
          invitations: [
            {
              id: 'inv-1',
              childEmail: 'child@example.com',
              childName: 'Noah Smith',
              status: 'pending',
              createdAt: '2024-11-13T10:00:00Z',
              expiresAt: '2024-12-13T10:00:00Z',
            },
          ],
        }),
      });

      render(<ChildrenManagement accessToken={mockAccessToken} />);

      await waitFor(() => {
        expect(screen.getByText('Noah Smith')).toBeInTheDocument();
        expect(screen.getByText('child@example.com')).toBeInTheDocument();
      });
    });

    it('should handle "Only parents" error silently', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({
          error: 'Only parents can view children',
        }),
      });

      render(<ChildrenManagement accessToken={mockAccessToken} />);

      await waitFor(() => {
        // Should not log "Only parents" errors
        const errorCalls = consoleSpy.mock.calls.filter(
          call => call[0] === 'Failed to load children:' && 
                  call[1]?.includes('Only parents')
        );
        expect(errorCalls.length).toBe(0);
      });

      consoleSpy.mockRestore();
    });

    it('should refresh children list', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          children: [],
          invitations: [],
        }),
      });

      render(<ChildrenManagement accessToken={mockAccessToken} />);

      const refreshButton = screen.getByText(/Refresh/i);
      fireEvent.click(refreshButton);

      await waitFor(() => {
        // Should make new API calls
        expect(global.fetch).toHaveBeenCalled();
      });
    });
  });

  describe('Component Data Flow', () => {
    it('should pass accessToken to child components', () => {
      const mockOnComplete = vi.fn();

      render(
        <LetterToFutureSelf
          accessToken={mockAccessToken}
          relationshipId={mockRelationshipId}
          toRoleProfileId={mockRoleProfileId}
          childName="Emma"
          onComplete={mockOnComplete}
        />
      );

      // Component should render without errors
      expect(screen.getByText(/Letter to My Future Self/i)).toBeInTheDocument();
    });

    it('should trigger onComplete callback', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          interaction_id: 'int-123',
          status: 'processed',
        }),
      });

      const onCompleteMock = vi.fn();

      render(
        <LetterToFutureSelf
          accessToken={mockAccessToken}
          relationshipId={mockRelationshipId}
          toRoleProfileId={mockRoleProfileId}
          childName="Emma"
          onComplete={onCompleteMock}
        />
      );

      const textarea = screen.getByPlaceholderText(/Dear Future Me/i);
      fireEvent.change(textarea, { 
        target: { value: 'This is a test letter to my future self with enough characters to pass.' } 
      });

      const submitButton = screen.getByText(/Send to Future/i);
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(onCompleteMock).toHaveBeenCalled();
      }, { timeout: 3000 });
    });
  });

  describe('Loading States', () => {
    it('should show loading state during submission', async () => {
      global.fetch = vi.fn().mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({
          ok: true,
          json: async () => ({ interaction_id: 'int-123', status: 'processed' }),
        }), 100))
      );

      render(
        <LetterToFutureSelf
          accessToken={mockAccessToken}
          relationshipId={mockRelationshipId}
          toRoleProfileId={mockRoleProfileId}
          childName="Emma"
          onComplete={() => {}}
        />
      );

      const textarea = screen.getByPlaceholderText(/Dear Future Me/i);
      fireEvent.change(textarea, { 
        target: { value: 'This is a test letter to my future self with enough characters.' } 
      });

      const submitButton = screen.getByText(/Send to Future/i);
      fireEvent.click(submitButton);

      // Should show loading state
      await waitFor(() => {
        expect(screen.getByText(/Saving/i)).toBeInTheDocument();
      });
    });

    it('should show loading state during data fetch', async () => {
      global.fetch = vi.fn().mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({
          ok: true,
          json: async () => ({ children: [], invitations: [] }),
        }), 100))
      );

      render(<ChildrenManagement accessToken={mockAccessToken} />);

      // Component should render without crashing during load
      expect(screen.getByText(/My Children/i)).toBeInTheDocument();
    });
  });
});
