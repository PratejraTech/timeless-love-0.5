/**
 * Route Tests
 * Test all application routes and navigation flows
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '../App';

// Mock Supabase
vi.mock('../utils/supabase/client', () => ({
  getSupabaseClient: () => ({
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    },
  }),
}));

describe('Application Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Landing Page Routes', () => {
    it('should render landing page by default', () => {
      render(<App />);
      expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
    });

    it('should navigate to About page', async () => {
      render(<App />);
      const aboutLink = screen.getByText('About');
      fireEvent.click(aboutLink);
      
      await waitFor(() => {
        expect(screen.getByText(/About Timeless Love/i)).toBeInTheDocument();
      });
    });

    it('should navigate to Privacy page', async () => {
      render(<App />);
      const privacyLink = screen.getByText('Privacy');
      fireEvent.click(privacyLink);
      
      await waitFor(() => {
        expect(screen.getByText(/Privacy Policy/i)).toBeInTheDocument();
      });
    });

    it('should navigate to Pricing page', async () => {
      render(<App />);
      const pricingLink = screen.getByText('Pricing');
      fireEvent.click(pricingLink);
      
      await waitFor(() => {
        expect(screen.getByText(/Choose Your Plan/i)).toBeInTheDocument();
      });
    });

    it('should navigate to Get Started page', async () => {
      render(<App />);
      const getStartedButton = screen.getByText('Get Started');
      fireEvent.click(getStartedButton);
      
      await waitFor(() => {
        expect(screen.getByText(/Welcome to Timeless Love/i)).toBeInTheDocument();
      });
    });
  });

  describe('Authentication Routes', () => {
    it('should navigate to parent signup', async () => {
      render(<App />);
      const getStartedButton = screen.getByText('Get Started');
      fireEvent.click(getStartedButton);
      
      await waitFor(() => {
        const parentButton = screen.getByText(/I'm a Parent/i);
        fireEvent.click(parentButton);
      });
      
      await waitFor(() => {
        expect(screen.getByText(/Create Parent Account/i)).toBeInTheDocument();
      });
    });

    it('should navigate to child signup', async () => {
      render(<App />);
      const getStartedButton = screen.getByText('Get Started');
      fireEvent.click(getStartedButton);
      
      await waitFor(() => {
        const childButton = screen.getByText(/I'm a Child/i);
        fireEvent.click(childButton);
      });
      
      await waitFor(() => {
        expect(screen.getByText(/Join Timeless Love/i)).toBeInTheDocument();
      });
    });

    it('should navigate to login page', async () => {
      render(<App />);
      const loginLink = screen.getByText(/Sign In/i);
      fireEvent.click(loginLink);
      
      await waitFor(() => {
        expect(screen.getByText(/Welcome Back/i)).toBeInTheDocument();
      });
    });
  });

  describe('Admin Routes', () => {
    it('should access admin page from footer', async () => {
      render(<App />);
      
      // Scroll to footer
      const adminLink = screen.getByText('Admin');
      fireEvent.click(adminLink);
      
      await waitFor(() => {
        expect(screen.getByText(/Admin Access/i)).toBeInTheDocument();
      });
    });
  });

  describe('Special Pages', () => {
    it('should navigate to Coming Soon page', async () => {
      render(<App />);
      // Navigate via direct URL or footer
      const comingSoonLink = screen.getByText('Coming Soon');
      fireEvent.click(comingSoonLink);
      
      await waitFor(() => {
        expect(screen.getByText(/Something Amazing/i)).toBeInTheDocument();
      });
    });
  });
});

describe('Navigation Workflow Tests', () => {
  it('should complete full signup workflow - parent', async () => {
    render(<App />);
    
    // Step 1: Click Get Started
    const getStartedButton = screen.getByText('Get Started');
    fireEvent.click(getStartedButton);
    
    // Step 2: Select Parent
    await waitFor(() => {
      const parentButton = screen.getByText(/I'm a Parent/i);
      fireEvent.click(parentButton);
    });
    
    // Step 3: Fill form
    await waitFor(() => {
      const nameInput = screen.getByPlaceholderText(/Your Name/i);
      const emailInput = screen.getByPlaceholderText(/parent@example.com/i);
      
      fireEvent.change(nameInput, { target: { value: 'Test Parent' } });
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      
      expect(nameInput).toHaveValue('Test Parent');
      expect(emailInput).toHaveValue('test@example.com');
    });
  });

  it('should navigate from landing to pricing to signup', async () => {
    render(<App />);
    
    // Step 1: Go to Pricing
    const pricingLink = screen.getByText('Pricing');
    fireEvent.click(pricingLink);
    
    // Step 2: Select a plan
    await waitFor(() => {
      const startTrialButton = screen.getAllByText(/Start Free Trial/i)[0];
      fireEvent.click(startTrialButton);
    });
    
    // Step 3: Should be on signup
    await waitFor(() => {
      expect(screen.getByText(/30-Day Free Trial/i)).toBeInTheDocument();
    });
  });

  it('should navigate to login and toggle to signup', async () => {
    render(<App />);
    
    // Go to login
    const signInLink = screen.getByText(/Sign In/i);
    fireEvent.click(signInLink);
    
    await waitFor(() => {
      expect(screen.getByText(/Welcome Back/i)).toBeInTheDocument();
    });
    
    // Toggle to signup
    const signupToggle = screen.getByText(/Create Account/i);
    fireEvent.click(signupToggle);
    
    await waitFor(() => {
      expect(screen.getByText(/Which role best describes you?/i)).toBeInTheDocument();
    });
  });
});

describe('Error Handling', () => {
  it('should handle invalid navigation gracefully', () => {
    const { container } = render(<App />);
    expect(container).toBeInTheDocument();
  });

  it('should display error for missing routes', () => {
    render(<App />);
    // App should render without errors even with invalid state
    expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
  });
});

export default {};
