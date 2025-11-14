/**
 * FeatureDock Demo Page
 * Next.js App Router demonstration
 */

'use client';

import { useState } from 'react';
import { FeatureDock } from '../../components/feature-dock/FeatureDock';
import { MotionProvider } from '../../lib/ui/motion';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Heart, Settings, ArrowLeft } from 'lucide-react';
import type { LayoutMode } from '../../components/feature-dock/types';

export default function FeatureDockDemoPage() {
  const [layout, setLayout] = useState<LayoutMode>('tabs');
  const [animationPreset, setAnimationPreset] = useState<'smooth' | 'snappy' | 'subtle' | 'none'>('smooth');

  // Available panels for demo
  const availablePanels = [
    'memories',
    'moments',
    'upload',
    'children',
    'analytics',
    'calendar',
    'activity',
    'settings',
  ];

  const headerSlot = (
    <Card className="p-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
            <Heart className="w-5 h-5 fill-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Timeless Love</h1>
            <p className="text-sm text-white/80">FeatureDock Demo</p>
          </div>
        </div>
        <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
          Demo Mode
        </Badge>
      </div>
    </Card>
  );

  const sidebarSlot = layout === 'resizable' ? (
    <Card className="p-4 h-full">
      <h3 className="font-semibold mb-4">Quick Actions</h3>
      <div className="space-y-2">
        <Button variant="outline" size="sm" className="w-full justify-start">
          Upload Memory
        </Button>
        <Button variant="outline" size="sm" className="w-full justify-start">
          Add Moment
        </Button>
        <Button variant="outline" size="sm" className="w-full justify-start">
          View Analytics
        </Button>
      </div>
    </Card>
  ) : null;

  return (
    <MotionProvider defaultPreset={animationPreset}>
      <div className="min-h-screen bg-[#f8f5f1]">
        {/* Demo Controls */}
        <div className="bg-white border-b sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.history.back()}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <div>
                  <h1 className="font-semibold">FeatureDock Demo</h1>
                  <p className="text-sm text-muted-foreground">
                    Try different layouts and configurations
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              {/* Layout Selector */}
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium">Layout:</label>
                <Select
                  value={layout}
                  onValueChange={(value) => setLayout(value as LayoutMode)}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tabs">Tabs</SelectItem>
                    <SelectItem value="accordion">Accordion</SelectItem>
                    <SelectItem value="drawer">Drawer</SelectItem>
                    <SelectItem value="resizable">Resizable</SelectItem>
                    <SelectItem value="grid">Grid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Animation Preset */}
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium">Animation:</label>
                <Select
                  value={animationPreset}
                  onValueChange={(value: any) => setAnimationPreset(value)}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="smooth">Smooth</SelectItem>
                    <SelectItem value="snappy">Snappy</SelectItem>
                    <SelectItem value="subtle">Subtle</SelectItem>
                    <SelectItem value="none">None</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Features */}
              <div className="flex items-center gap-2">
                <Badge variant="outline">Search Enabled</Badge>
                <Badge variant="outline">⌘K Command Palette</Badge>
                <Badge variant="outline">Lazy Loading</Badge>
              </div>
            </div>
          </div>
        </div>

        {/* FeatureDock */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          <FeatureDock
            layout={layout}
            panels={availablePanels}
            defaultActive="memories"
            headerSlot={headerSlot}
            sidebarSlot={sidebarSlot}
            enableSearch={true}
            enableCommandPalette={true}
            animationPreset={animationPreset}
            onPanelChange={(panelId) => console.log('Panel changed:', panelId)}
          />
        </div>

        {/* Info Footer */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <Settings className="w-4 h-4" />
              FeatureDock Features
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✅ <strong>Lazy Loading:</strong> Panels load on-demand for optimal performance</li>
              <li>✅ <strong>Multiple Layouts:</strong> Tabs, Accordion, Drawer, Resizable, Grid</li>
              <li>✅ <strong>Animations:</strong> Framer Motion with reduced-motion support</li>
              <li>✅ <strong>Accessibility:</strong> Keyboard navigation, ARIA labels, focus management</li>
              <li>✅ <strong>TypeScript:</strong> Fully typed panel registry and props</li>
              <li>✅ <strong>Composable:</strong> Header, footer, sidebar slots for customization</li>
              <li>✅ <strong>Search:</strong> Built-in panel search with filtering</li>
              <li>✅ <strong>Command Palette:</strong> ⌘K shortcut for quick navigation</li>
            </ul>
          </Card>
        </div>
      </div>
    </MotionProvider>
  );
}
