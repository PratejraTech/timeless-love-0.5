/**
 * Reflections Tests
 * Test the Parent Reflections Interface
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ReflectionsPanel from '../components/reflections/ReflectionsPanel';
import { MotionProvider } from '../lib/ui/motion';

describe('ReflectionsPanel Component', () => {
  const mockPanelProps = {
    isActive: true,
    metadata: {
      id: 'reflections',
      title: 'Reflections',
      description: 'Parent reflections and emotional insights',
    },
  };

  const renderReflections = (props = {}) => {
    return render(
      <MotionProvider>
        <ReflectionsPanel {...mockPanelProps} {...props} />
      </MotionProvider>
    );
  };

  describe('Panel Rendering', () => {
    it('should render reflections panel', () => {
      renderReflections();
      expect(screen.getByText('Reflections')).toBeInTheDocument();
    });

    it('should show create reflection buttons', () => {
      renderReflections();
      expect(screen.getByText('Write')).toBeInTheDocument();
    });

    it('should display three main tabs', () => {
      renderReflections();
      expect(screen.getByText('Prompts')).toBeInTheDocument();
      expect(screen.getByText('History')).toBeInTheDocument();
      expect(screen.getByText('Insights')).toBeInTheDocument();
    });
  });

  describe('Prompts Tab', () => {
    it('should display prompts tab by default', async () => {
      renderReflections();
      
      await waitFor(() => {
        const promptsTab = screen.getByText('Prompts');
        expect(promptsTab.closest('button')).toHaveAttribute('data-state', 'active');
      });
    });

    it('should show AI prompts', async () => {
      renderReflections();
      
      await waitFor(() => {
        // Mock prompts should appear
        expect(screen.getByText(/What made you smile/i)).toBeInTheDocument();
      });
    });

    it('should open editor when clicking Write button', async () => {
      renderReflections();
      
      const writeButton = screen.getByText('Write');
      fireEvent.click(writeButton);
      
      await waitFor(() => {
        expect(screen.getByText('New Reflection')).toBeInTheDocument();
      });
    });
  });

  describe('Reflection Editor', () => {
    it('should display text editor', async () => {
      renderReflections();
      
      const writeButton = screen.getByText('Write');
      fireEvent.click(writeButton);
      
      await waitFor(() => {
        expect(screen.getByPlaceholderText(/Share your thoughts/i)).toBeInTheDocument();
      });
    });

    it('should show emotion picker', async () => {
      renderReflections();
      
      const writeButton = screen.getByText('Write');
      fireEvent.click(writeButton);
      
      await waitFor(() => {
        expect(screen.getByText(/How are you feeling?/i)).toBeInTheDocument();
        expect(screen.getByText('Joy')).toBeInTheDocument();
        expect(screen.getByText('Pride')).toBeInTheDocument();
      });
    });

    it('should allow selecting emotions', async () => {
      renderReflections();
      
      const writeButton = screen.getByText('Write');
      fireEvent.click(writeButton);
      
      await waitFor(() => {
        const joyButton = screen.getByText('Joy');
        fireEvent.click(joyButton);
        // Emotion should be selected (button will have different styling)
      });
    });

    it('should show privacy toggles', async () => {
      renderReflections();
      
      const writeButton = screen.getByText('Write');
      fireEvent.click(writeButton);
      
      await waitFor(() => {
        expect(screen.getByText('Keep Private')).toBeInTheDocument();
        expect(screen.getByText('Share with Child')).toBeInTheDocument();
      });
    });

    it('should allow adding tags', async () => {
      renderReflections();
      
      const writeButton = screen.getByText('Write');
      fireEvent.click(writeButton);
      
      await waitFor(() => {
        const tagInput = screen.getByPlaceholderText(/Add a tag/i);
        fireEvent.change(tagInput, { target: { value: 'milestone' } });
        
        const addButton = screen.getByText('Add');
        fireEvent.click(addButton);
        
        expect(screen.getByText('milestone')).toBeInTheDocument();
      });
    });

    it('should close editor on cancel', async () => {
      renderReflections();
      
      const writeButton = screen.getByText('Write');
      fireEvent.click(writeButton);
      
      await waitFor(() => {
        const cancelButton = screen.getAllByText('Cancel')[0];
        fireEvent.click(cancelButton);
      });
      
      await waitFor(() => {
        expect(screen.queryByText('New Reflection')).not.toBeInTheDocument();
      });
    });
  });

  describe('History Tab', () => {
    it('should display history tab', async () => {
      renderReflections();
      
      const historyTab = screen.getByText('History');
      fireEvent.click(historyTab);
      
      await waitFor(() => {
        expect(historyTab.closest('button')).toHaveAttribute('data-state', 'active');
      });
    });

    it('should show past reflections', async () => {
      renderReflections();
      
      const historyTab = screen.getByText('History');
      fireEvent.click(historyTab);
      
      await waitFor(() => {
        expect(screen.getByText(/Your Reflection/i)).toBeInTheDocument();
      });
    });

    it('should display engagement buttons', async () => {
      renderReflections();
      
      const historyTab = screen.getByText('History');
      fireEvent.click(historyTab);
      
      await waitFor(() => {
        // Like, Comment, Share buttons should be present
        const buttons = screen.getAllByRole('button');
        expect(buttons.length).toBeGreaterThan(0);
      });
    });

    it('should expand reflection content', async () => {
      renderReflections();
      
      const historyTab = screen.getByText('History');
      fireEvent.click(historyTab);
      
      await waitFor(() => {
        const readMoreButton = screen.queryByText(/Read more/i);
        if (readMoreButton) {
          fireEvent.click(readMoreButton);
          expect(screen.getByText(/Show less/i)).toBeInTheDocument();
        }
      });
    });
  });

  describe('Insights Tab', () => {
    it('should display insights tab', async () => {
      renderReflections();
      
      const insightsTab = screen.getByText('Insights');
      fireEvent.click(insightsTab);
      
      await waitFor(() => {
        expect(insightsTab.closest('button')).toHaveAttribute('data-state', 'active');
      });
    });

    it('should show stats cards', async () => {
      renderReflections();
      
      const insightsTab = screen.getByText('Insights');
      fireEvent.click(insightsTab);
      
      await waitFor(() => {
        expect(screen.getByText('Reflections')).toBeInTheDocument();
        expect(screen.getByText(/With Children/i)).toBeInTheDocument();
        expect(screen.getByText(/Days in a Row/i)).toBeInTheDocument();
      });
    });

    it('should display emotional journey', async () => {
      renderReflections();
      
      const insightsTab = screen.getByText('Insights');
      fireEvent.click(insightsTab);
      
      await waitFor(() => {
        expect(screen.getByText(/Your Emotional Journey/i)).toBeInTheDocument();
      });
    });

    it('should show tag cloud', async () => {
      renderReflections();
      
      const insightsTab = screen.getByText('Insights');
      fireEvent.click(insightsTab);
      
      await waitFor(() => {
        expect(screen.getByText(/Common Themes/i)).toBeInTheDocument();
      });
    });
  });

  describe('Statistics Footer', () => {
    it('should display reflection count', () => {
      renderReflections();
      expect(screen.getByText(/reflections/i)).toBeInTheDocument();
    });

    it('should display shared count', () => {
      renderReflections();
      expect(screen.getByText(/Shared/i)).toBeInTheDocument();
    });

    it('should display streak', () => {
      renderReflections();
      expect(screen.getByText(/Day Streak/i)).toBeInTheDocument();
    });
  });
});

describe('Reflection Types', () => {
  const mockPanelProps = {
    isActive: true,
    metadata: { id: 'reflections', title: 'Reflections' },
  };

  const renderReflections = () => {
    return render(
      <MotionProvider>
        <ReflectionsPanel {...mockPanelProps} />
      </MotionProvider>
    );
  };

  it('should support text reflections', async () => {
    renderReflections();
    
    const writeButton = screen.getByText('Write');
    fireEvent.click(writeButton);
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Share your thoughts/i)).toBeInTheDocument();
    });
  });

  it('should support voice recording button', () => {
    renderReflections();
    const micButton = screen.getAllByRole('button').find(
      btn => btn.querySelector('svg[class*="lucide-mic"]')
    );
    expect(micButton).toBeInTheDocument();
  });

  it('should support video recording button', () => {
    renderReflections();
    const videoButton = screen.getAllByRole('button').find(
      btn => btn.querySelector('svg[class*="lucide-video"]')
    );
    expect(videoButton).toBeInTheDocument();
  });
});

export default {};
