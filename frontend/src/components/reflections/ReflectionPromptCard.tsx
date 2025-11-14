/**
 * Reflection Prompt Card
 * Display AI-curated reflection prompts
 */

'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Sparkles, 
  Heart, 
  Lightbulb, 
  Calendar,
  TrendingUp,
  Smile,
  PenLine,
  Mic,
  Video,
  ChevronRight
} from 'lucide-react';
import type { ReflectionPrompt, ReflectionType } from './types';

interface ReflectionPromptCardProps {
  prompt: ReflectionPrompt;
  onRespond: (type: ReflectionType) => void;
}

export function ReflectionPromptCard({ prompt, onRespond }: ReflectionPromptCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getCategoryIcon = () => {
    switch (prompt.category) {
      case 'gratitude':
        return Heart;
      case 'milestone':
        return TrendingUp;
      case 'value':
        return Lightbulb;
      case 'memory':
        return Calendar;
      case 'emotion':
        return Smile;
      default:
        return Sparkles;
    }
  };

  const getCategoryColor = () => {
    switch (prompt.category) {
      case 'gratitude':
        return 'from-rose-100 to-pink-100 border-rose-200';
      case 'milestone':
        return 'from-blue-100 to-cyan-100 border-blue-200';
      case 'value':
        return 'from-amber-100 to-yellow-100 border-amber-200';
      case 'memory':
        return 'from-purple-100 to-pink-100 border-purple-200';
      case 'emotion':
        return 'from-green-100 to-emerald-100 border-green-200';
      default:
        return 'from-gray-100 to-slate-100 border-gray-200';
    }
  };

  const Icon = getCategoryIcon();

  return (
    <motion.div
      layout
      whileHover={{ scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <Card className={`p-6 bg-gradient-to-br ${getCategoryColor()} cursor-pointer`}>
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <Badge variant="secondary" className="mb-2">
                {prompt.category}
              </Badge>
              {prompt.aiGenerated && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Sparkles className="w-3 h-3" />
                  AI-Generated
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Prompt */}
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">{prompt.prompt}</h3>
          {prompt.subPrompt && (
            <p className="text-sm text-muted-foreground">{prompt.subPrompt}</p>
          )}
        </div>

        {/* Related Context */}
        {(prompt.relatedMemories && prompt.relatedMemories.length > 0) && (
          <div className="mb-4 pb-4 border-b border-white/50">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <Calendar className="w-4 h-4" />
              {prompt.relatedMemories.length} related memories
              <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
            </button>

            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 space-y-2"
              >
                {prompt.relatedMemories.map((memId, idx) => (
                  <div
                    key={memId}
                    className="bg-white/60 rounded-lg p-3 text-sm"
                  >
                    <div className="font-medium">Memory {idx + 1}</div>
                    <div className="text-xs text-muted-foreground">
                      Uploaded recently
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={() => onRespond('text')}
            className="flex-1 bg-white/90 hover:bg-white text-foreground"
          >
            <PenLine className="w-4 h-4 mr-2" />
            Write
          </Button>
          <Button
            onClick={() => onRespond('voice')}
            variant="outline"
            className="bg-white/60 hover:bg-white/80"
          >
            <Mic className="w-4 h-4" />
          </Button>
          <Button
            onClick={() => onRespond('video')}
            variant="outline"
            className="bg-white/60 hover:bg-white/80"
          >
            <Video className="w-4 h-4" />
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}
