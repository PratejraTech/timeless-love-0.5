/**
 * FeatureDock Type Definitions
 * Strongly typed panel contracts and configuration
 */

import { ReactNode, ComponentType } from 'react';

export type LayoutMode = 'tabs' | 'accordion' | 'drawer' | 'resizable' | 'grid';

export interface PanelMetadata {
  id: string;
  title: string;
  description?: string;
  icon?: ComponentType<{ className?: string }>;
  badge?: string | number;
  order?: number;
  defaultOpen?: boolean;
  minWidth?: number;
  maxWidth?: number;
  defaultWidth?: number;
}

export interface PanelProps {
  isActive?: boolean;
  onClose?: () => void;
  onAction?: (action: string, data?: any) => void;
  metadata?: PanelMetadata;
}

export interface PanelRegistration {
  metadata: PanelMetadata;
  component: () => Promise<{ default: ComponentType<PanelProps> }>;
}

export interface FeatureDockProps {
  layout?: LayoutMode;
  panels: string[];
  defaultActive?: string;
  onPanelChange?: (panelId: string) => void;
  className?: string;
  headerSlot?: ReactNode;
  footerSlot?: ReactNode;
  sidebarSlot?: ReactNode;
  enableSearch?: boolean;
  enableCommandPalette?: boolean;
  animationPreset?: 'smooth' | 'snappy' | 'subtle' | 'none';
}

export interface PanelContext {
  activePanel: string | null;
  setActivePanel: (id: string) => void;
  layout: LayoutMode;
  isLoading: boolean;
}

export type PanelRegistry = Record<string, PanelRegistration>;
