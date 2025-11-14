/**
 * Moments Panel
 * Virtues, values, and special moments
 */

'use client';

import { PanelProps } from '../types';
import { Button } from '../../ui/button';
import { Card } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Sparkles, Heart, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { staggerContainer, staggerItem } from '../../../lib/ui/motion';

export default function MomentsPanel({ isActive }: PanelProps) {
  const moments = [
    {
      id: '1',
      type: 'virtue',
      title: 'The Power of Kindness',
      content: 'Always be kind to others, even when it\'s hard. Kindness is a superpower that makes the world better.',
      author: 'Mom',
      date: '2024-11-01',
      likes: 5,
    },
    {
      id: '2',
      type: 'value',
      title: 'Family First',
      content: 'Family comes first, always. No matter what happens, we stick together and support each other.',
      author: 'Dad',
      date: '2024-10-28',
      likes: 8,
    },
    {
      id: '3',
      type: 'text',
      title: 'First Steps',
      content: 'Today you took your first steps! I\'m so proud of you. Remember this moment - you\'ve always been brave.',
      author: 'Mom',
      date: '2024-10-25',
      likes: 12,
    },
  ];

  const getTypeBadge = (type: string) => {
    const variants = {
      virtue: 'bg-amber-100 text-amber-700 border-amber-200',
      value: 'bg-rose-100 text-rose-700 border-rose-200',
      text: 'bg-gray-100 text-gray-700 border-gray-200',
    };
    return variants[type as keyof typeof variants] || variants.text;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <Sparkles className="w-6 h-6" />
            Moments
          </h2>
          <p className="text-muted-foreground">
            Cherished memories and values
          </p>
        </div>
        <Button>
          <Sparkles className="w-4 h-4 mr-2" />
          Add Moment
        </Button>
      </div>

      {/* Moments Feed */}
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-4"
      >
        {moments.map(moment => (
          <motion.div key={moment.id} variants={staggerItem}>
            <Card className="p-6 space-y-4 hover:shadow-md transition-shadow">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <Badge className={getTypeBadge(moment.type)}>
                    {moment.type}
                  </Badge>
                  <h3 className="font-semibold mt-2">{moment.title}</h3>
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  <div>{moment.author}</div>
                  <div>{new Date(moment.date).toLocaleDateString()}</div>
                </div>
              </div>

              {/* Content */}
              <p className="text-sm leading-relaxed">{moment.content}</p>

              {/* Actions */}
              <div className="flex items-center gap-4 pt-2 border-t">
                <Button variant="ghost" size="sm" className="gap-2">
                  <Heart className="w-4 h-4" />
                  {moment.likes}
                </Button>
                <Button variant="ghost" size="sm" className="gap-2">
                  <MessageCircle className="w-4 h-4" />
                  Comment
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
