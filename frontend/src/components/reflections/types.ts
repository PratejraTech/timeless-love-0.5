/**
 * Reflections System Types
 * Parent-side reflections interface types
 */

export type ReflectionType = 'text' | 'voice' | 'video';
export type ReflectionPromptCategory = 'gratitude' | 'milestone' | 'value' | 'memory' | 'future' | 'emotion';

export interface ReflectionPrompt {
  id: string;
  category: ReflectionPromptCategory;
  prompt: string;
  subPrompt?: string;
  relatedMemories?: string[];
  relatedMoments?: string[];
  icon?: string;
  aiGenerated: boolean;
  expiresAt?: string;
}

export interface Reflection {
  id: string;
  parentId: string;
  promptId?: string;
  type: ReflectionType;
  content: string;
  mediaUrl?: string;
  mediaDuration?: number;
  relatedMemories: string[];
  relatedMoments: string[];
  emotions?: string[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
  isPrivate: boolean;
  shareWithChild: boolean;
  childViewedAt?: string;
  engagement: {
    likes: number;
    comments: number;
    shares: number;
  };
}

export interface ReflectionComment {
  id: string;
  reflectionId: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: string;
  isSharedToChild: boolean;
  moderationStatus?: 'pending' | 'approved' | 'rejected';
}

export interface MemoryCluster {
  id: string;
  title: string;
  description: string;
  memories: string[];
  timeframe: {
    start: string;
    end: string;
  };
  theme: string;
  emotionalTone: string;
}

export interface ReflectionInsight {
  type: 'streak' | 'milestone' | 'pattern' | 'suggestion';
  title: string;
  description: string;
  data?: any;
  icon?: string;
}
