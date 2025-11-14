/**
 * Memories Panel
 * Display and manage uploaded memories
 */

'use client';

import { useState } from 'react';
import { PanelProps } from '../types';
import { Button } from '../../ui/button';
import { Card } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Heart, Calendar, Eye, Download } from 'lucide-react';
import { motion } from 'motion/react';
import { staggerContainer, staggerItem } from '../../../lib/ui/motion';

export default function MemoriesPanel({ isActive, metadata }: PanelProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Mock data - in production, fetch from API
  const memories = [
    {
      id: '1',
      title: 'First Day of School',
      description: 'Emma\'s first day of kindergarten',
      date: '2024-09-01',
      type: 'image',
      tags: ['milestone', 'school'],
      views: 12,
    },
    {
      id: '2',
      title: 'Family Vacation',
      description: 'Summer trip to the beach',
      date: '2024-07-15',
      type: 'video',
      tags: ['family', 'vacation'],
      views: 24,
    },
    {
      id: '3',
      title: 'Birthday Celebration',
      description: '8th birthday party',
      date: '2024-06-10',
      type: 'image',
      tags: ['birthday', 'celebration'],
      views: 18,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Your Memories</h2>
          <p className="text-muted-foreground">
            {memories.length} memories preserved
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            Grid
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            List
          </Button>
        </div>
      </div>

      {/* Memories Grid */}
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
            : 'space-y-4'
        }
      >
        {memories.map(memory => (
          <motion.div key={memory.id} variants={staggerItem}>
            <Card className="overflow-hidden hover:shadow-lg transition-shadow">
              {/* Thumbnail */}
              <div className="aspect-video bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                <Heart className="w-12 h-12 text-purple-400" />
              </div>

              {/* Content */}
              <div className="p-4 space-y-3">
                <div>
                  <h3 className="font-semibold">{memory.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {memory.description}
                  </p>
                </div>

                {/* Metadata */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Calendar className="w-3 h-3" />
                  {new Date(memory.date).toLocaleDateString()}
                  <span>•</span>
                  <Eye className="w-3 h-3" />
                  {memory.views} views
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {memory.tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button size="sm" variant="outline" className="flex-1">
                    <Eye className="w-3 h-3 mr-1" />
                    View
                  </Button>
                  <Button size="sm" variant="outline">
                    <Download className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Empty State */}
      {memories.length === 0 && (
        <div className="text-center py-12">
          <Heart className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground mb-4">No memories yet</p>
          <Button>Upload Your First Memory</Button>
        </div>
      )}
    </div>
  );
}
