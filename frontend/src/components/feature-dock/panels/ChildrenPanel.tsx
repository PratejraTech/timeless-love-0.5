/**
 * Children Panel
 * Manage children and relationships
 */

'use client';

import { PanelProps } from '../types';
import { Button } from '../../ui/button';
import { Card } from '../../ui/card';
import { Avatar, AvatarFallback } from '../../ui/avatar';
import { Users, Mail, Calendar, Plus } from 'lucide-react';

export default function ChildrenPanel({ isActive }: PanelProps) {
  const children = [
    {
      id: '1',
      name: 'Emma',
      age: 8,
      favoriteColor: '#9333ea',
      relationshipStatus: 'active',
      memoriesShared: 24,
    },
    {
      id: '2',
      name: 'Oliver',
      age: 5,
      favoriteColor: '#3b82f6',
      relationshipStatus: 'active',
      memoriesShared: 12,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Your Children</h2>
          <p className="text-muted-foreground">
            Manage your children and share memories
          </p>
        </div>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Invite Child
        </Button>
      </div>

      <div className="grid gap-4">
        {children.map(child => (
          <Card key={child.id} className="p-6">
            <div className="flex items-start gap-4">
              <Avatar className="w-16 h-16" style={{ backgroundColor: child.favoriteColor }}>
                <AvatarFallback className="text-white text-xl">
                  {child.name[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{child.name}</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  {child.age} years old
                </p>
                <div className="flex gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {child.memoriesShared} memories
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {child.relationshipStatus}
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm">
                View Profile
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
