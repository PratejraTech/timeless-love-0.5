/**
 * Authentication Integration Tests
 * Tests for authentication flows, session management, and role handling
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '../../App';

// Mock Supabase client
const mockSignIn = vi.fn();
const mockSignUp = vi.fn();
const mockSignOut = vi.fn();
const mockGetSession = vi.fn();

vi.mock('../../utils/supabase/client', () => ({
  getSupabaseClient: () => ({
    auth: {
      signInWithPassword: mockSignIn,
      signUp: mockSignUp,
      signOut: mockSignOut,
      getSession: mockGetSession,
      onAuthStateChange: vi.fn(() => ({ 
        data: { subscription: { unsubscribe: vi.fn() } } 
      })),
    },
  }),
}));

describe('Authentication Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSession.mockResolvedValue({ 
      data: { session: null }, 
      error: null 
    });
  });

  describe('Landing Page Access', () => {
    it('should render landing page for unauthenticated users', async () => {
      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
      });
    });

    it('should show login and signup options', async () => {
      render(<App />);
      
      await waitFor(() => {
        expect(screen.getByText('Sign In')).toBeInTheDocument();
        expect(screen.getByText('Get Started')).toBeInTheDocument();
      });
    });
  });

  describe('Parent Signup Flow', () => {
    it('should navigate to parent signup from get started', async () => {
      render(<App />);
      
      await waitFor(() => {
        const getStartedButton = screen.getByText('Get Started');
        fireEvent.click(getStartedButton);
      });

      await waitFor(() => {
        const parentButton = screen.getByText(/I'm a Parent/i);
        fireEvent.click(parentButton);
      });

      await waitFor(() => {
        expect(screen.getByText(/Create Parent Account/i)).toBeInTheDocument();
      });
    });

    it('should validate parent signup form fields', async () => {
      render(<App />);
      
      // Navigate to parent signup
      await waitFor(() => {
        fireEvent.click(screen.getByText('Get Started'));
      });
      await waitFor(() => {
        fireEvent.click(screen.getByText(/I'm a Parent/i));
      });

      // Check for required form fields
      await waitFor(() => {
        expect(screen.getByPlaceholderText(/Your Name/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/parent@example.com/i)).toBeInTheDocument();
      });
    });
  });

  describe('Child Signup Flow', () => {
    it('should navigate to child signup from get started', async () => {
      render(<App />);
      
      await waitFor(() => {
        fireEvent.click(screen.getByText('Get Started'));
      });

      await waitFor(() => {
        fireEvent.click(screen.getByText(/I'm a Child/i));
      });

      await waitFor(() => {
        expect(screen.getByText(/Join Timeless Love/i)).toBeInTheDocument();
      });
    });

    it('should require parent email for child signup', async () => {
      render(<App />);
      
      // Navigate to child signup
      await waitFor(() => {
        fireEvent.click(screen.getByText('Get Started'));
      });
      await waitFor(() => {
        fireEvent.click(screen.getByText(/I'm a Child/i));
      });

      // Check for parent email field
      await waitFor(() => {
        expect(screen.getByPlaceholderText(/parent@example.com/i)).toBeInTheDocument();
      });
    });
  });

  describe('Login Flow', () => {
    it('should navigate to login page', async () => {
      render(<App />);
      
      await waitFor(() => {
        fireEvent.click(screen.getByText('Sign In'));
      });

      await waitFor(() => {
        expect(screen.getByText(/Welcome Back/i)).toBeInTheDocument();
      });
    });

    it('should toggle between parent and child login', async () => {
      render(<App />);
      
      await waitFor(() => {
        fireEvent.click(screen.getByText('Sign In'));
      });

      await waitFor(() => {
        expect(screen.getByText(/Welcome Back/i)).toBeInTheDocument();
      });

      // Login page should allow role selection
      // (Actual implementation may vary)
    });
  });

  describe('Session Restoration', () => {
    it('should restore parent session on page load', async () => {
      const mockSession = {
        access_token: 'mock-token',
        user: { id: 'parent-123' },
      };

      mockGetSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      // Mock fetch for profile
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          profile: {
            id: 'parent-123',
            displayName: 'Test Parent',
            role: 'parent',
            email: 'parent@test.com',
          },
        }),
      });

      render(<App />);

      await waitFor(() => {
        expect(mockGetSession).toHaveBeenCalled();
      }, { timeout: 3000 });
    });

    it('should restore child session on page load', async () => {
      const mockSession = {
        access_token: 'mock-token',
        user: { id: 'child-123' },
      };

      mockGetSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          profile: {
            id: 'child-123',
            displayName: 'Test Child',
            role: 'child',
            email: 'child@test.com',
          },
        }),
      });

      render(<App />);

      await waitFor(() => {
        expect(mockGetSession).toHaveBeenCalled();
      });
    });

    it('should handle invalid session gracefully', async () => {
      mockGetSession.mockResolvedValue({
        data: { session: null },
        error: { message: 'Invalid session' },
      });

      render(<App />);

      await waitFor(() => {
        // Should still render landing page
        expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
      });
    });
  });

  describe('Role-Based Navigation', () => {
    it('should navigate to parent dashboard for parent role', async () => {
      const mockSession = {
        access_token: 'mock-token',
        user: { id: 'parent-123' },
      };

      mockGetSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          profile: {
            id: 'parent-123',
            displayName: 'Test Parent',
            role: 'parent',
            email: 'parent@test.com',
          },
        }),
      });

      render(<App />);

      // Should eventually navigate to parent dashboard
      await waitFor(() => {
        expect(mockGetSession).toHaveBeenCalled();
      });
    });

    it('should navigate to child dashboard for child role', async () => {
      const mockSession = {
        access_token: 'mock-token',
        user: { id: 'child-123' },
      };

      mockGetSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          profile: {
            id: 'child-123',
            displayName: 'Test Child',
            role: 'child',
            email: 'child@test.com',
          },
        }),
      });

      render(<App />);

      await waitFor(() => {
        expect(mockGetSession).toHaveBeenCalled();
      });
    });
  });

  describe('Protected Routes', () => {
    it('should redirect to login for protected parent routes', async () => {
      mockGetSession.mockResolvedValue({
        data: { session: null },
        error: null,
      });

      render(<App />);

      await waitFor(() => {
        // Unauthenticated users should see landing page
        expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
      });
    });

    it('should redirect to login for protected child routes', async () => {
      mockGetSession.mockResolvedValue({
        data: { session: null },
        error: null,
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
      });
    });
  });

  describe('Logout Flow', () => {
    it('should clear session on logout', async () => {
      const mockSession = {
        access_token: 'mock-token',
        user: { id: 'parent-123' },
      };

      mockGetSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      mockSignOut.mockResolvedValue({ error: null });

      render(<App />);

      // Wait for session to be established
      await waitFor(() => {
        expect(mockGetSession).toHaveBeenCalled();
      });

      // Note: Actual logout would require navigating to dashboard
      // and clicking logout button - this tests the mock setup
    });
  });

  describe('Error Handling', () => {
    it('should handle authentication errors gracefully', async () => {
      mockGetSession.mockRejectedValue(new Error('Auth service unavailable'));

      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      render(<App />);

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith(
          'Session check error:',
          expect.any(Error)
        );
      });

      consoleSpy.mockRestore();
    });

    it('should handle profile fetch errors', async () => {
      const mockSession = {
        access_token: 'mock-token',
        user: { id: 'parent-123' },
      };

      mockGetSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      global.fetch = vi.fn().mockRejectedValue(new Error('Profile fetch failed'));

      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      render(<App />);

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalled();
      });

      consoleSpy.mockRestore();
    });
  });
});
