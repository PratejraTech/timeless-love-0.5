/**
 * Activity Panel
 */

'use client';

import { PanelProps } from '../types';
import { Card } from '../../ui/card';
import { Bell, Heart, Upload, Eye } from 'lucide-react';

export default function ActivityPanel({ isActive }: PanelProps) {
  const activities = [
    { type: 'view', message: 'Emma viewed "First Day of School"', time: '2 hours ago', icon: Eye },
    { type: 'like', message: 'Oliver liked "Family Vacation"', time: '5 hours ago', icon: Heart },
    { type: 'upload', message: 'You uploaded a new memory', time: '1 day ago', icon: Upload },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold flex items-center gap-2">
        <Bell className="w-6 h-6" />
        Activity
      </h2>
      <div className="space-y-3">
        {activities.map((activity, i) => {
          const Icon = activity.icon;
          return (
            <Card key={i} className="p-4 flex items-center gap-4">
              <div className="bg-accent p-2 rounded">
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="text-sm">{activity.message}</div>
                <div className="text-xs text-muted-foreground">{activity.time}</div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
