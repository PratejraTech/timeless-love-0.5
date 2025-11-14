/**
 * Reflection Insights
 * Analytics and patterns from reflections
 */

'use client';

import { motion } from 'motion/react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  TrendingUp, 
  Flame, 
  Target,
  Lightbulb,
  Calendar,
  Heart,
  BarChart3,
  Award
} from 'lucide-react';
import { staggerContainer, staggerItem } from '../../lib/ui/motion';
import type { Reflection, ReflectionInsight } from './types';

interface ReflectionInsightsProps {
  reflections: Reflection[];
}

export function ReflectionInsights({ reflections }: ReflectionInsightsProps) {
  // Calculate insights
  const totalReflections = reflections.length;
  const sharedReflections = reflections.filter(r => r.shareWithChild).length;
  const privateReflections = reflections.filter(r => r.isPrivate).length;
  
  // Calculate streak
  const sortedDates = reflections
    .map(r => new Date(r.createdAt).toDateString())
    .filter((date, index, self) => self.indexOf(date) === index)
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  
  let streak = 0;
  const today = new Date().toDateString();
  if (sortedDates[0] === today || sortedDates[0] === new Date(Date.now() - 86400000).toDateString()) {
    streak = 1;
    for (let i = 1; i < sortedDates.length; i++) {
      const prevDate = new Date(sortedDates[i - 1]);
      const currDate = new Date(sortedDates[i]);
      const diffDays = Math.floor((prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        streak++;
      } else {
        break;
      }
    }
  }

  // Most common emotions
  const emotionCounts: Record<string, number> = {};
  reflections.forEach(r => {
    r.emotions?.forEach(emotion => {
      emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
    });
  });
  const topEmotions = Object.entries(emotionCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Most used tags
  const tagCounts: Record<string, number> = {};
  reflections.forEach(r => {
    r.tags?.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  const topTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const insights: ReflectionInsight[] = [
    {
      type: 'streak',
      title: `${streak} Day Streak!`,
      description: streak > 0
        ? 'Keep reflecting daily to maintain your streak'
        : 'Start a reflection streak today',
      data: { streak },
      icon: 'flame',
    },
    {
      type: 'milestone',
      title: 'Milestones',
      description: `You've created ${totalReflections} reflections`,
      data: { total: totalReflections, shared: sharedReflections },
      icon: 'award',
    },
    {
      type: 'pattern',
      title: 'Emotional Patterns',
      description: topEmotions.length > 0
        ? `Most felt: ${topEmotions[0][0]}`
        : 'No emotions tracked yet',
      data: { emotions: topEmotions },
      icon: 'heart',
    },
    {
      type: 'suggestion',
      title: 'Keep Growing',
      description: 'Try reflecting on a challenging moment this week',
      icon: 'lightbulb',
    },
  ];

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="space-y-6"
    >
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div variants={staggerItem}>
          <Card className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <Badge className="bg-purple-100 text-purple-700 border-purple-200">
                Total
              </Badge>
            </div>
            <div className="text-3xl font-bold text-purple-700 mb-1">
              {totalReflections}
            </div>
            <div className="text-sm text-purple-600">Reflections</div>
          </Card>
        </motion.div>

        <motion.div variants={staggerItem}>
          <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
            <div className="flex items-center justify-between mb-2">
              <Heart className="w-5 h-5 text-green-600" />
              <Badge className="bg-green-100 text-green-700 border-green-200">
                Shared
              </Badge>
            </div>
            <div className="text-3xl font-bold text-green-700 mb-1">
              {sharedReflections}
            </div>
            <div className="text-sm text-green-600">With Children</div>
          </Card>
        </motion.div>

        <motion.div variants={staggerItem}>
          <Card className="p-6 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
            <div className="flex items-center justify-between mb-2">
              <Flame className="w-5 h-5 text-amber-600" />
              <Badge className="bg-amber-100 text-amber-700 border-amber-200">
                Streak
              </Badge>
            </div>
            <div className="text-3xl font-bold text-amber-700 mb-1">
              {streak}
            </div>
            <div className="text-sm text-amber-600">Days in a Row</div>
          </Card>
        </motion.div>
      </div>

      {/* Insights Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((insight, index) => (
          <motion.div key={index} variants={staggerItem}>
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center">
                  {insight.icon === 'flame' && <Flame className="w-6 h-6 text-orange-600" />}
                  {insight.icon === 'award' && <Award className="w-6 h-6 text-purple-600" />}
                  {insight.icon === 'heart' && <Heart className="w-6 h-6 text-rose-600" />}
                  {insight.icon === 'lightbulb' && <Lightbulb className="w-6 h-6 text-amber-600" />}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">{insight.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {insight.description}
                  </p>
                  {insight.type === 'pattern' && insight.data?.emotions && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {insight.data.emotions.map(([emotion, count]: [string, number]) => (
                        <Badge key={emotion} variant="secondary">
                          {emotion} ({count})
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Emotional Journey */}
      {topEmotions.length > 0 && (
        <motion.div variants={staggerItem}>
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Heart className="w-5 h-5" />
              Your Emotional Journey
            </h3>
            <div className="space-y-3">
              {topEmotions.map(([emotion, count]) => (
                <div key={emotion}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm capitalize">{emotion}</span>
                    <span className="text-sm text-muted-foreground">
                      {count} times
                    </span>
                  </div>
                  <div className="w-full bg-accent rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
                      style={{
                        width: `${(count / Math.max(...topEmotions.map(e => e[1]))) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Tags Cloud */}
      {topTags.length > 0 && (
        <motion.div variants={staggerItem}>
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Common Themes
            </h3>
            <div className="flex flex-wrap gap-2">
              {topTags.map(([tag, count]) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="text-base px-3 py-1"
                  style={{
                    fontSize: `${Math.max(12, Math.min(20, 12 + (count / 2)))}px`,
                  }}
                >
                  {tag} ({count})
                </Badge>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Call to Action */}
      <motion.div variants={staggerItem}>
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200 text-center">
          <Target className="w-12 h-12 mx-auto text-blue-600 mb-3" />
          <h3 className="font-semibold mb-2">Keep Reflecting</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Regular reflection strengthens family bonds and creates lasting memories
          </p>
          <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
            Create a Reflection
          </Button>
        </Card>
      </motion.div>
    </motion.div>
  );
}
