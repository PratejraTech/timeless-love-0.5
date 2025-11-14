/**
 * Analytics Panel
 * Insights and usage statistics
 */

'use client';

import { PanelProps } from '../types';
import { Card } from '../../ui/card';
import { BarChart3, TrendingUp, Eye, Heart } from 'lucide-react';

export default function AnalyticsPanel({ isActive }: PanelProps) {
  const stats = [
    { label: 'Total Memories', value: '36', icon: Heart, change: '+12%' },
    { label: 'Total Views', value: '248', icon: Eye, change: '+24%' },
    { label: 'Engagement Rate', value: '87%', icon: TrendingUp, change: '+5%' },
    { label: 'Active Children', value: '2', icon: BarChart3, change: '0%' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Analytics</h2>
        <p className="text-muted-foreground">
          Insights into your memories and engagement
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(stat => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Icon className="w-5 h-5 text-muted-foreground" />
                <span className="text-xs text-green-600 font-medium">
                  {stat.change}
                </span>
              </div>
              <div className="text-2xl font-bold mb-1">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </Card>
          );
        })}
      </div>

      <Card className="p-6">
        <h3 className="font-semibold mb-4">Memory Activity</h3>
        <div className="h-64 flex items-center justify-center bg-accent/50 rounded">
          <p className="text-muted-foreground">Chart visualization would go here</p>
        </div>
      </Card>
    </div>
  );
}
