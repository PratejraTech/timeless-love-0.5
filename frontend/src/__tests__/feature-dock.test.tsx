/**
 * FeatureDock Tests
 * Test the FeatureDock system functionality
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { FeatureDock } from '../components/feature-dock/FeatureDock';
import { MotionProvider } from '../lib/ui/motion';

describe('FeatureDock Component', () => {
  const mockPanels = ['memories', 'moments', 'reflections'];
  
  const renderFeatureDock = (props = {}) => {
    return render(
      <MotionProvider>
        <FeatureDock
          layout="tabs"
          panels={mockPanels}
          defaultActive="memories"
          {...props}
        />
      </MotionProvider>
    );
  };

  describe('Tabs Layout', () => {
    it('should render tabs layout', () => {
      renderFeatureDock();
      expect(screen.getByRole('tablist')).toBeInTheDocument();
    });

    it('should display all panel tabs', () => {
      renderFeatureDock();
      expect(screen.getByText('Memories')).toBeInTheDocument();
      expect(screen.getByText('Moments')).toBeInTheDocument();
      expect(screen.getByText('Reflections')).toBeInTheDocument();
    });

    it('should switch between tabs', async () => {
      renderFeatureDock();
      
      const momentsTab = screen.getByText('Moments');
      fireEvent.click(momentsTab);
      
      await waitFor(() => {
        expect(momentsTab.closest('button')).toHaveAttribute('data-state', 'active');
      });
    });

    it('should lazy load panel content', async () => {
      renderFeatureDock();
      
      const reflectionsTab = screen.getByText('Reflections');
      fireEvent.click(reflectionsTab);
      
      // Wait for lazy loading
      await waitFor(() => {
        expect(screen.getByText(/Reflections/i)).toBeInTheDocument();
      }, { timeout: 3000 });
    });
  });

  describe('Accordion Layout', () => {
    it('should render accordion layout', () => {
      renderFeatureDock({ layout: 'accordion' });
      expect(screen.getByText('Memories')).toBeInTheDocument();
    });

    it('should expand/collapse accordion items', async () => {
      renderFeatureDock({ layout: 'accordion' });
      
      const memoriesAccordion = screen.getByText('Memories').closest('button');
      if (memoriesAccordion) {
        fireEvent.click(memoriesAccordion);
        
        await waitFor(() => {
          expect(memoriesAccordion).toHaveAttribute('data-state', 'open');
        });
      }
    });
  });

  describe('Drawer Layout', () => {
    it('should render drawer layout', () => {
      renderFeatureDock({ layout: 'drawer' });
      expect(screen.getByText('Open Features')).toBeInTheDocument();
    });

    it('should open drawer on button click', async () => {
      renderFeatureDock({ layout: 'drawer' });
      
      const openButton = screen.getByText('Open Features');
      fireEvent.click(openButton);
      
      await waitFor(() => {
        expect(screen.getByText('Features')).toBeInTheDocument();
      });
    });
  });

  describe('Grid Layout', () => {
    it('should render grid layout', () => {
      renderFeatureDock({ layout: 'grid' });
      expect(screen.getByText('Memories')).toBeInTheDocument();
      expect(screen.getByText('Moments')).toBeInTheDocument();
    });

    it('should display all panels in grid', () => {
      renderFeatureDock({ layout: 'grid' });
      mockPanels.forEach(panel => {
        expect(screen.getByText(panel, { exact: false })).toBeInTheDocument();
      });
    });
  });

  describe('Search Functionality', () => {
    it('should render search input when enabled', () => {
      renderFeatureDock({ enableSearch: true });
      expect(screen.getByPlaceholderText('Search features...')).toBeInTheDocument();
    });

    it('should filter panels by search query', async () => {
      renderFeatureDock({ enableSearch: true });
      
      const searchInput = screen.getByPlaceholderText('Search features...');
      fireEvent.change(searchInput, { target: { value: 'reflections' } });
      
      await waitFor(() => {
        expect(screen.getByText('Reflections')).toBeInTheDocument();
        expect(screen.queryByText('Memories')).not.toBeInTheDocument();
      });
    });

    it('should clear search query', async () => {
      renderFeatureDock({ enableSearch: true });
      
      const searchInput = screen.getByPlaceholderText('Search features...');
      fireEvent.change(searchInput, { target: { value: 'test' } });
      
      const clearButton = searchInput.parentElement?.querySelector('button');
      if (clearButton) {
        fireEvent.click(clearButton);
        expect(searchInput).toHaveValue('');
      }
    });
  });

  describe('Custom Slots', () => {
    it('should render header slot', () => {
      const headerSlot = <div>Custom Header</div>;
      renderFeatureDock({ headerSlot });
      expect(screen.getByText('Custom Header')).toBeInTheDocument();
    });

    it('should render footer slot', () => {
      const footerSlot = <div>Custom Footer</div>;
      renderFeatureDock({ footerSlot });
      expect(screen.getByText('Custom Footer')).toBeInTheDocument();
    });

    it('should render sidebar slot in resizable layout', () => {
      const sidebarSlot = <div>Custom Sidebar</div>;
      renderFeatureDock({ layout: 'resizable', sidebarSlot });
      expect(screen.getByText('Custom Sidebar')).toBeInTheDocument();
    });
  });

  describe('Panel Change Callback', () => {
    it('should call onPanelChange when switching panels', async () => {
      const onPanelChange = vi.fn();
      renderFeatureDock({ onPanelChange });
      
      const momentsTab = screen.getByText('Moments');
      fireEvent.click(momentsTab);
      
      await waitFor(() => {
        expect(onPanelChange).toHaveBeenCalledWith('moments');
      });
    });
  });

  describe('Animation Presets', () => {
    it('should apply smooth animation preset', () => {
      renderFeatureDock({ animationPreset: 'smooth' });
      expect(screen.getByText('Memories')).toBeInTheDocument();
    });

    it('should apply snappy animation preset', () => {
      renderFeatureDock({ animationPreset: 'snappy' });
      expect(screen.getByText('Memories')).toBeInTheDocument();
    });

    it('should apply none animation preset', () => {
      renderFeatureDock({ animationPreset: 'none' });
      expect(screen.getByText('Memories')).toBeInTheDocument();
    });
  });
});

describe('Panel Registry', () => {
  it('should register all default panels', async () => {
    const { panelRegistry } = await import('../components/feature-dock/registry');
    
    expect(panelRegistry.memories).toBeDefined();
    expect(panelRegistry.moments).toBeDefined();
    expect(panelRegistry.reflections).toBeDefined();
    expect(panelRegistry.upload).toBeDefined();
    expect(panelRegistry.children).toBeDefined();
    expect(panelRegistry.analytics).toBeDefined();
  });

  it('should have correct panel metadata', async () => {
    const { getPanelMetadata } = await import('../components/feature-dock/registry');
    
    const metadata = getPanelMetadata('memories');
    expect(metadata?.title).toBe('Memories');
    expect(metadata?.description).toContain('memories');
  });
});

export default {};
