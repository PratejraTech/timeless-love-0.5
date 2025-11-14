/**
 * Calendar Panel
 * Scheduled releases and milestones
 */

'use client';

import { PanelProps } from '../types';
import { Card } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Calendar, Clock } from 'lucide-react';

export default function CalendarPanel({ isActive }: PanelProps) {
  const events = [
    { date: '2024-12-25', title: 'Christmas Memory Release', type: 'release' },
    { date: '2024-12-31', title: 'Year in Review', type: 'milestone' },
    { date: '2025-01-15', title: 'Birthday Video Unlock', type: 'release' },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Calendar</h2>
      <div className="space-y-3">
        {events.map((event, i) => (
          <Card key={i} className="p-4 flex items-center gap-4">
            <div className="bg-primary/10 p-3 rounded">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="font-medium">{event.title}</div>
              <div className="text-sm text-muted-foreground flex items-center gap-2">
                <Clock className="w-3 h-3" />
                {new Date(event.date).toLocaleDateString()}
              </div>
            </div>
            <Badge>{event.type}</Badge>
          </Card>
        ))}
      </div>
    </div>
  );
}
