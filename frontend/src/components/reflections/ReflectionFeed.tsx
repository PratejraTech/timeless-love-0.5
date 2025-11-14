/**
 * Reflection Feed
 * Display and interact with past reflections
 */

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  MoreVertical,
  Lock,
  ChevronDown,
  ChevronUp,
  Send
} from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { staggerContainer, staggerItem } from '../../lib/ui/motion';
import type { Reflection, ReflectionComment } from './types';

interface ReflectionFeedProps {
  reflections: Reflection[];
  onRefresh: () => void;
}

export function ReflectionFeed({ reflections, onRefresh }: ReflectionFeedProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [commentingId, setCommentingId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  const handleLike = (reflectionId: string) => {
    // API call to like reflection
    console.log('Like reflection:', reflectionId);
  };

  const handleComment = async (reflectionId: string) => {
    if (!commentText.trim()) return;

    // API call to add comment
    console.log('Add comment:', reflectionId, commentText);
    setCommentText('');
    setCommentingId(null);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getEmotionEmoji = (emotion: string) => {
    const emojiMap: Record<string, string> = {
      joy: '😊',
      pride: '🌟',
      love: '❤️',
      gratitude: '🙏',
      hope: '🌈',
      nostalgia: '🕰️',
      peace: '☮️',
      wonder: '✨',
    };
    return emojiMap[emotion.toLowerCase()] || '💭';
  };

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="space-y-4"
    >
      {reflections.length === 0 ? (
        <Card className="p-12 text-center">
          <Heart className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground mb-4">No reflections yet</p>
          <Button variant="outline" onClick={onRefresh}>
            Refresh
          </Button>
        </Card>
      ) : (
        reflections.map((reflection) => (
          <motion.div key={reflection.id} variants={staggerItem}>
            <Card className="overflow-hidden hover:shadow-lg transition-shadow">
              {/* Header */}
              <div className="p-6 pb-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                        You
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">Your Reflection</div>
                      <div className="text-sm text-muted-foreground">
                        {formatDate(reflection.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {reflection.isPrivate && (
                      <Badge variant="outline" className="gap-1">
                        <Lock className="w-3 h-3" />
                        Private
                      </Badge>
                    )}
                    {reflection.shareWithChild && (
                      <Badge className="bg-green-100 text-green-700 border-green-200">
                        <Share2 className="w-3 h-3 mr-1" />
                        Shared
                      </Badge>
                    )}
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-3">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {expandedId === reflection.id
                      ? reflection.content
                      : reflection.content.length > 200
                      ? reflection.content.substring(0, 200) + '...'
                      : reflection.content}
                  </p>

                  {reflection.content.length > 200 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setExpandedId(
                          expandedId === reflection.id ? null : reflection.id
                        )
                      }
                      className="text-purple-600 hover:text-purple-700"
                    >
                      {expandedId === reflection.id ? (
                        <>
                          <ChevronUp className="w-4 h-4 mr-1" />
                          Show less
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4 mr-1" />
                          Read more
                        </>
                      )}
                    </Button>
                  )}

                  {/* Emotions */}
                  {reflection.emotions && reflection.emotions.length > 0 && (
                    <div className="flex items-center gap-2 pt-2">
                      {reflection.emotions.map((emotion) => (
                        <span key={emotion} className="text-lg">
                          {getEmotionEmoji(emotion)}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Tags */}
                  {reflection.tags && reflection.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {reflection.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Engagement Bar */}
              <div className="border-t px-6 py-3 bg-accent/50">
                <div className="flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLike(reflection.id)}
                    className="gap-2 hover:text-rose-600"
                  >
                    <Heart className="w-4 h-4" />
                    {reflection.engagement.likes}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setCommentingId(
                        commentingId === reflection.id ? null : reflection.id
                      )
                    }
                    className="gap-2 hover:text-blue-600"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {reflection.engagement.comments}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-2 hover:text-green-600"
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </Button>
                </div>
              </div>

              {/* Comment Box */}
              <AnimatePresence>
                {commentingId === reflection.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t px-6 py-4 bg-blue-50/50"
                  >
                    <div className="space-y-3">
                      <Textarea
                        placeholder="Add a comment to send to your child's feed..."
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        rows={3}
                        className="bg-white"
                      />
                      <div className="flex justify-between items-center">
                        <p className="text-xs text-muted-foreground">
                          Comments are moderated for safety
                        </p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setCommentingId(null);
                              setCommentText('');
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleComment(reflection.id)}
                            disabled={!commentText.trim()}
                            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                          >
                            <Send className="w-4 h-4 mr-2" />
                            Send to Child
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        ))
      )}
    </motion.div>
  );
}
