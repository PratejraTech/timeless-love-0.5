/**
 * Reflections Panel - Main Component
 * Parent-side reflections interface for FeatureDock
 */

'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PanelProps } from '../feature-dock/types';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { 
  Heart, 
  Sparkles, 
  PenLine, 
  History, 
  TrendingUp,
  Plus,
  Mic,
  Video,
  FileText
} from 'lucide-react';
import { ReflectionPromptCard } from './ReflectionPromptCard';
import { ReflectionEditor } from './ReflectionEditor';
import { ReflectionFeed } from './ReflectionFeed';
import { ReflectionInsights } from './ReflectionInsights';
import { staggerContainer, staggerItem } from '../../lib/ui/motion';
import type { Reflection, ReflectionPrompt, ReflectionType } from './types';

export default function ReflectionsPanel({ isActive, metadata }: PanelProps) {
  const [activeTab, setActiveTab] = useState<'prompts' | 'history' | 'insights'>('prompts');
  const [showEditor, setShowEditor] = useState(false);
  const [editorType, setEditorType] = useState<ReflectionType>('text');
  const [selectedPrompt, setSelectedPrompt] = useState<ReflectionPrompt | null>(null);
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [prompts, setPrompts] = useState<ReflectionPrompt[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch prompts and reflections
  useEffect(() => {
    if (isActive) {
      fetchPrompts();
      fetchReflections();
    }
  }, [isActive]);

  const fetchPrompts = async () => {
    setLoading(true);
    try {
      // Mock data - replace with actual API call
      const mockPrompts: ReflectionPrompt[] = [
        {
          id: '1',
          category: 'gratitude',
          prompt: 'What made you smile about your child today?',
          subPrompt: 'Think about a small moment that brought you joy',
          relatedMemories: ['mem-1', 'mem-2'],
          aiGenerated: true,
        },
        {
          id: '2',
          category: 'milestone',
          prompt: 'Reflect on Emma\'s recent achievements',
          subPrompt: 'You uploaded 3 memories about school this week',
          relatedMemories: ['mem-3', 'mem-4'],
          aiGenerated: true,
        },
        {
          id: '3',
          category: 'value',
          prompt: 'What family value did you reinforce today?',
          subPrompt: 'How did you teach kindness, courage, or honesty?',
          aiGenerated: false,
        },
        {
          id: '4',
          category: 'emotion',
          prompt: 'How are you feeling as a parent right now?',
          subPrompt: 'Take a moment to check in with yourself',
          aiGenerated: false,
        },
      ];

      setPrompts(mockPrompts);
    } catch (error) {
      console.error('Error fetching prompts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReflections = async () => {
    try {
      // Mock data - replace with actual API call
      const mockReflections: Reflection[] = [
        {
          id: 'ref-1',
          parentId: 'parent-1',
          type: 'text',
          content: 'Today Emma showed such kindness to her little brother. She shared her favorite toy without being asked. These small moments remind me why patience and modeling kindness matter so much.',
          relatedMemories: ['mem-1'],
          relatedMoments: [],
          emotions: ['joy', 'pride'],
          tags: ['kindness', 'sibling-love'],
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          isPrivate: false,
          shareWithChild: true,
          engagement: {
            likes: 3,
            comments: 1,
            shares: 0,
          },
        },
        {
          id: 'ref-2',
          parentId: 'parent-1',
          type: 'text',
          content: 'Watching her read her first chapter book cover to cover. The concentration on her face, the excitement when she finished. I want to remember this forever.',
          relatedMemories: ['mem-2'],
          relatedMoments: [],
          emotions: ['pride', 'nostalgia'],
          tags: ['milestone', 'reading'],
          createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
          updatedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
          isPrivate: false,
          shareWithChild: false,
          engagement: {
            likes: 5,
            comments: 2,
            shares: 1,
          },
        },
      ];

      setReflections(mockReflections);
    } catch (error) {
      console.error('Error fetching reflections:', error);
    }
  };

  const handleCreateReflection = (type: ReflectionType, prompt?: ReflectionPrompt) => {
    setEditorType(type);
    setSelectedPrompt(prompt || null);
    setShowEditor(true);
  };

  const handleSaveReflection = async (reflection: Partial<Reflection>) => {
    try {
      // Save reflection via API
      console.log('Saving reflection:', reflection);
      
      // Update local state
      const newReflection: Reflection = {
        id: `ref-${Date.now()}`,
        parentId: 'parent-1',
        type: editorType,
        content: reflection.content || '',
        relatedMemories: reflection.relatedMemories || [],
        relatedMoments: reflection.relatedMoments || [],
        emotions: reflection.emotions || [],
        tags: reflection.tags || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isPrivate: reflection.isPrivate || false,
        shareWithChild: reflection.shareWithChild || false,
        engagement: {
          likes: 0,
          comments: 0,
          shares: 0,
        },
      };

      setReflections(prev => [newReflection, ...prev]);
      setShowEditor(false);
      setSelectedPrompt(null);
    } catch (error) {
      console.error('Error saving reflection:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-amber-500" />
            Reflections
          </h2>
          <p className="text-muted-foreground mt-1">
            Capture thoughts, emotions, and insights about your parenting journey
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() => handleCreateReflection('text')}
            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
          >
            <PenLine className="w-4 h-4 mr-2" />
            Write
          </Button>
          <Button
            variant="outline"
            onClick={() => handleCreateReflection('voice')}
          >
            <Mic className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            onClick={() => handleCreateReflection('video')}
          >
            <Video className="w-4 h-4" />
          </Button>
        </div>
      </motion.div>

      {/* Reflection Editor Modal */}
      <AnimatePresence>
        {showEditor && (
          <ReflectionEditor
            type={editorType}
            prompt={selectedPrompt}
            onSave={handleSaveReflection}
            onCancel={() => {
              setShowEditor(false);
              setSelectedPrompt(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="prompts" className="gap-2">
            <Sparkles className="w-4 h-4" />
            Prompts
            {prompts.length > 0 && (
              <Badge variant="secondary" className="ml-1">
                {prompts.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <History className="w-4 h-4" />
            History
            {reflections.length > 0 && (
              <Badge variant="secondary" className="ml-1">
                {reflections.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="insights" className="gap-2">
            <TrendingUp className="w-4 h-4" />
            Insights
          </TabsTrigger>
        </TabsList>

        {/* Prompts Tab */}
        <TabsContent value="prompts" className="mt-6">
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="space-y-4"
          >
            {prompts.map((prompt) => (
              <motion.div key={prompt.id} variants={staggerItem}>
                <ReflectionPromptCard
                  prompt={prompt}
                  onRespond={(type) => handleCreateReflection(type, prompt)}
                />
              </motion.div>
            ))}

            {prompts.length === 0 && (
              <Card className="p-12 text-center">
                <Sparkles className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground mb-4">
                  No reflection prompts available right now
                </p>
                <Button
                  variant="outline"
                  onClick={() => handleCreateReflection('text')}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Start a Free Reflection
                </Button>
              </Card>
            )}
          </motion.div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="mt-6">
          <ReflectionFeed
            reflections={reflections}
            onRefresh={fetchReflections}
          />
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="mt-6">
          <ReflectionInsights reflections={reflections} />
        </TabsContent>
      </Tabs>

      {/* Stats Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="p-6 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-amber-700">
                {reflections.length}
              </div>
              <div className="text-sm text-amber-600">Reflections</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-amber-700">
                {reflections.filter(r => r.shareWithChild).length}
              </div>
              <div className="text-sm text-amber-600">Shared</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-amber-700">
                {Math.max(...reflections.map(r => 
                  new Date(r.createdAt).getDate() === new Date().getDate() ? 1 : 0
                ))}
              </div>
              <div className="text-sm text-amber-600">Day Streak</div>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
