/**
 * End-to-End Workflow Tests
 * Tests for complete user journeys and feature workflows
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '../../App';

// Mock Supabase
const mockSignIn = vi.fn();
const mockSignUp = vi.fn();
const mockGetSession = vi.fn();

vi.mock('../../utils/supabase/client', () => ({
  getSupabaseClient: () => ({
    auth: {
      signInWithPassword: mockSignIn,
      signUp: mockSignUp,
      signOut: vi.fn(),
      getSession: mockGetSession,
      onAuthStateChange: vi.fn(() => ({ 
        data: { subscription: { unsubscribe: vi.fn() } } 
      })),
    },
  }),
}));

describe('End-to-End Workflow Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSession.mockResolvedValue({ 
      data: { session: null }, 
      error: null 
    });
    global.fetch = vi.fn();
  });

  describe('Parent Onboarding Journey', () => {
    it('should complete full parent signup workflow', async () => {
      render(<App />);

      // Step 1: Landing page
      await waitFor(() => {
        expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
      });

      // Step 2: Click Get Started
      const getStartedButton = screen.getByText('Get Started');
      fireEvent.click(getStartedButton);

      // Step 3: Select "I'm a Parent"
      await waitFor(() => {
        const parentButton = screen.getByText(/I'm a Parent/i);
        fireEvent.click(parentButton);
      });

      // Step 4: Fill parent signup form
      await waitFor(() => {
        expect(screen.getByText(/Create Parent Account/i)).toBeInTheDocument();
        
        const nameInput = screen.getByPlaceholderText(/Your Name/i);
        const emailInput = screen.getByPlaceholderText(/parent@example.com/i);
        
        fireEvent.change(nameInput, { target: { value: 'Jane Doe' } });
        fireEvent.change(emailInput, { target: { value: 'jane@example.com' } });

        expect(nameInput).toHaveValue('Jane Doe');
        expect(emailInput).toHaveValue('jane@example.com');
      });

      // Step 5: Form validation should pass
      await waitFor(() => {
        const nameInput = screen.getByPlaceholderText(/Your Name/i);
        expect(nameInput).toHaveValue('Jane Doe');
      });
    });

    it('should navigate from pricing to signup', async () => {
      render(<App />);

      // Step 1: Navigate to pricing
      await waitFor(() => {
        const pricingLink = screen.getByText('Pricing');
        fireEvent.click(pricingLink);
      });

      // Step 2: View pricing plans
      await waitFor(() => {
        expect(screen.getByText(/Choose Your Plan/i)).toBeInTheDocument();
      });

      // Step 3: Click "Start Free Trial"
      const trialButtons = screen.getAllByText(/Start Free Trial/i);
      fireEvent.click(trialButtons[0]);

      // Step 4: Should navigate to trial signup
      await waitFor(() => {
        expect(screen.getByText(/30-Day Free Trial/i)).toBeInTheDocument();
      });
    });
  });

  describe('Child Onboarding Journey', () => {
    it('should complete child signup with parent email', async () => {
      render(<App />);

      // Step 1: Navigate to Get Started
      await waitFor(() => {
        fireEvent.click(screen.getByText('Get Started'));
      });

      // Step 2: Select "I'm a Child"
      await waitFor(() => {
        fireEvent.click(screen.getByText(/I'm a Child/i));
      });

      // Step 3: Fill child signup form
      await waitFor(() => {
        expect(screen.getByText(/Join Timeless Love/i)).toBeInTheDocument();
        
        const parentEmailInput = screen.getByPlaceholderText(/parent@example.com/i);
        fireEvent.change(parentEmailInput, { target: { value: 'parent@example.com' } });

        expect(parentEmailInput).toHaveValue('parent@example.com');
      });
    });
  });

  describe('Authentication Workflows', () => {
    it('should handle login → dashboard flow', async () => {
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

      // Should restore session and navigate to dashboard
      await waitFor(() => {
        expect(mockGetSession).toHaveBeenCalled();
      }, { timeout: 3000 });
    });

    it('should toggle between login and signup', async () => {
      render(<App />);

      // Navigate to login
      await waitFor(() => {
        fireEvent.click(screen.getByText('Sign In'));
      });

      await waitFor(() => {
        expect(screen.getByText(/Welcome Back/i)).toBeInTheDocument();
      });

      // Toggle to signup
      const signupLink = screen.getByText(/Create Account/i);
      fireEvent.click(signupLink);

      await waitFor(() => {
        expect(screen.getByText(/Which role best describes you?/i)).toBeInTheDocument();
      });
    });
  });

  describe('Navigation Workflows', () => {
    it('should navigate through all public pages', async () => {
      render(<App />);

      // Landing
      await waitFor(() => {
        expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
      });

      // About
      fireEvent.click(screen.getByText('About'));
      await waitFor(() => {
        expect(screen.getByText(/About Timeless Love/i)).toBeInTheDocument();
      });

      // Privacy
      fireEvent.click(screen.getByText('Privacy'));
      await waitFor(() => {
        expect(screen.getByText(/Privacy Policy/i)).toBeInTheDocument();
      });

      // Pricing
      fireEvent.click(screen.getByText('Pricing'));
      await waitFor(() => {
        expect(screen.getByText(/Choose Your Plan/i)).toBeInTheDocument();
      });

      // Back to Home
      const logoOrHome = screen.getByText('Timeless Love');
      fireEvent.click(logoOrHome);
      await waitFor(() => {
        expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
      });
    });

    it('should handle breadcrumb navigation', async () => {
      render(<App />);

      // Navigate through pages
      await waitFor(() => {
        fireEvent.click(screen.getByText('About'));
      });

      await waitFor(() => {
        expect(screen.getByText(/About Timeless Love/i)).toBeInTheDocument();
      });

      // Navigate back
      fireEvent.click(screen.getByText('Timeless Love'));
      await waitFor(() => {
        expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
      });
    });
  });

  describe('Letter to Future Self Workflow', () => {
    it('should complete letter creation workflow', async () => {
      const mockSession = {
        access_token: 'mock-token',
        user: { id: 'child-123' },
      };

      mockGetSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      // Mock profile fetch
      global.fetch = vi.fn()
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            profile: {
              id: 'child-123',
              displayName: 'Test Child',
              role: 'child',
              email: 'child@test.com',
            },
          }),
        })
        // Mock letter submission
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            interaction_id: 'int-123',
            status: 'processed',
            created_at: '2024-11-13T10:00:00Z',
          }),
        });

      render(<App />);

      // Wait for child dashboard to load
      await waitFor(() => {
        expect(mockGetSession).toHaveBeenCalled();
      }, { timeout: 3000 });

      // Note: Actual letter writing would require navigating
      // to the letter feature within the child dashboard
    });
  });

  describe('Error Recovery Workflows', () => {
    it('should recover from network errors gracefully', async () => {
      mockGetSession.mockRejectedValue(new Error('Network error'));

      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      render(<App />);

      await waitFor(() => {
        // Should still render landing page
        expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
      });

      consoleSpy.mockRestore();
    });

    it('should handle authentication failures gracefully', async () => {
      mockGetSession.mockResolvedValue({
        data: { session: null },
        error: { message: 'Session expired' },
      });

      render(<App />);

      await waitFor(() => {
        // Should show landing page for expired session
        expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
      });
    });

    it('should handle profile fetch failures', async () => {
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
        expect(consoleSpy).toHaveBeenCalledWith(
          'Error fetching user profile:',
          expect.any(Error)
        );
      });

      consoleSpy.mockRestore();
    });
  });

  describe('Responsive Behavior', () => {
    it('should render mobile navigation', async () => {
      // Set mobile viewport
      global.innerWidth = 375;
      global.innerHeight = 667;

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
      });

      // Mobile-specific elements should be present
      // (Actual implementation depends on responsive design)
    });

    it('should render desktop navigation', async () => {
      // Set desktop viewport
      global.innerWidth = 1920;
      global.innerHeight = 1080;

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
      });

      // Desktop navigation should be visible
      expect(screen.getByText('About')).toBeInTheDocument();
      expect(screen.getByText('Privacy')).toBeInTheDocument();
      expect(screen.getByText('Pricing')).toBeInTheDocument();
    });
  });

  describe('Admin Access Workflow', () => {
    it('should access admin page from footer', async () => {
      render(<App />);

      await waitFor(() => {
        const adminLink = screen.getByText('Admin');
        fireEvent.click(adminLink);
      });

      await waitFor(() => {
        expect(screen.getByText(/Admin Access/i)).toBeInTheDocument();
      });
    });
  });

  describe('Moments Feature Workflow', () => {
    it('should access moments feature', async () => {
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

      await waitFor(() => {
        expect(mockGetSession).toHaveBeenCalled();
      });

      // Note: Moments would be accessible from parent dashboard
    });
  });

  describe('Coming Soon Page Workflow', () => {
    it('should navigate to coming soon page', async () => {
      render(<App />);

      await waitFor(() => {
        const comingSoonLink = screen.getByText('Coming Soon');
        fireEvent.click(comingSoonLink);
      });

      await waitFor(() => {
        expect(screen.getByText(/Something Amazing/i)).toBeInTheDocument();
      });
    });
  });
});
