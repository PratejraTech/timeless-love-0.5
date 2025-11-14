/**
 * Panel Registry
 * Central registration of all available panels with lazy loading
 */

import { PanelRegistry } from './types';
import { 
  Heart, 
  Upload, 
  Users, 
  Settings, 
  BarChart3, 
  Sparkles,
  Calendar,
  Bell,
  FileText,
  Image as ImageIcon,
  PenLine
} from 'lucide-react';

export const panelRegistry: PanelRegistry = {
  memories: {
    metadata: {
      id: 'memories',
      title: 'Memories',
      description: 'View and manage your uploaded memories',
      icon: Heart,
      order: 1,
      defaultOpen: true,
    },
    component: () => import('./panels/MemoriesPanel'),
  },
  
  moments: {
    metadata: {
      id: 'moments',
      title: 'Moments',
      description: 'Virtues, values, and special moments',
      icon: Sparkles,
      order: 2,
    },
    component: () => import('./panels/MomentsPanel'),
  },

  reflections: {
    metadata: {
      id: 'reflections',
      title: 'Reflections',
      description: 'Parent reflections and emotional insights',
      icon: PenLine,
      order: 3,
      badge: 'New',
    },
    component: () => import('../reflections/ReflectionsPanel'),
  },
  
  upload: {
    metadata: {
      id: 'upload',
      title: 'Upload',
      description: 'Upload new memories and moments',
      icon: Upload,
      order: 4,
    },
    component: () => import('./panels/UploadPanel'),
  },
  
  children: {
    metadata: {
      id: 'children',
      title: 'Children',
      description: 'Manage your children and relationships',
      icon: Users,
      order: 5,
    },
    component: () => import('./panels/ChildrenPanel'),
  },
  
  analytics: {
    metadata: {
      id: 'analytics',
      title: 'Analytics',
      description: 'Insights and usage statistics',
      icon: BarChart3,
      order: 6,
    },
    component: () => import('./panels/AnalyticsPanel'),
  },
  
  calendar: {
    metadata: {
      id: 'calendar',
      title: 'Calendar',
      description: 'Scheduled releases and milestones',
      icon: Calendar,
      order: 7,
    },
    component: () => import('./panels/CalendarPanel'),
  },
  
  activity: {
    metadata: {
      id: 'activity',
      title: 'Activity',
      description: 'Recent activity and notifications',
      icon: Bell,
      order: 8,
    },
    component: () => import('./panels/ActivityPanel'),
  },
  
  settings: {
    metadata: {
      id: 'settings',
      title: 'Settings',
      description: 'Account and privacy settings',
      icon: Settings,
      order: 9,
    },
    component: () => import('./panels/SettingsPanel'),
  },
  
  gallery: {
    metadata: {
      id: 'gallery',
      title: 'Gallery',
      description: 'Visual gallery of all memories',
      icon: ImageIcon,
      order: 10,
    },
    component: () => import('./panels/GalleryPanel'),
  },
  
  documents: {
    metadata: {
      id: 'documents',
      title: 'Documents',
      description: 'Important documents and files',
      icon: FileText,
      order: 11,
    },
    component: () => import('./panels/DocumentsPanel'),
  },
};

// Helper to get panel metadata
export function getPanelMetadata(panelId: string) {
  return panelRegistry[panelId]?.metadata;
}

// Helper to get sorted panels
export function getSortedPanels(panelIds: string[]) {
  return panelIds
    .map(id => panelRegistry[id])
    .filter(Boolean)
    .sort((a, b) => (a.metadata.order || 999) - (b.metadata.order || 999));
}

// Helper to lazy load panel component
export async function loadPanel(panelId: string) {
  const registration = panelRegistry[panelId];
  if (!registration) {
    throw new Error(`Panel "${panelId}" not found in registry`);
  }
  return registration.component();
}