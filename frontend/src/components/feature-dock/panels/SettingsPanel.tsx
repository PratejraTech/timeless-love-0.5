/**
 * Settings Panel
 */

'use client';

import { PanelProps } from '../types';
import { Card } from '../../ui/card';
import { Label } from '../../ui/label';
import { Switch } from '../../ui/switch';
import { Button } from '../../ui/button';
import { Settings, Bell, Lock, Palette } from 'lucide-react';

export default function SettingsPanel({ isActive }: PanelProps) {
  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="text-2xl font-semibold flex items-center gap-2">
        <Settings className="w-6 h-6" />
        Settings
      </h2>

      <Card className="p-6 space-y-6">
        <div>
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Notifications
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="email-notif">Email notifications</Label>
              <Switch id="email-notif" />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="push-notif">Push notifications</Label>
              <Switch id="push-notif" />
            </div>
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Lock className="w-4 h-4" />
            Privacy
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="private">Private profile</Label>
              <Switch id="private" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="analytics">Usage analytics</Label>
              <Switch id="analytics" />
            </div>
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Palette className="w-4 h-4" />
            Appearance
          </h3>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">Light</Button>
            <Button variant="outline" size="sm">Dark</Button>
            <Button variant="outline" size="sm">System</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
