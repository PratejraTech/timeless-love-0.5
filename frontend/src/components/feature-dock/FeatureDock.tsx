/**
 * FeatureDock - Composable Feature Container
 * Consolidates multi-page features into a single animated surface
 */

'use client';

import { useState, useEffect, Suspense, lazy, ComponentType } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Command, Menu, Search, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { FeatureDockProps, PanelProps, PanelContext } from './types';
import { panelRegistry, getPanelMetadata } from './registry';
import { useMotion, getMotionConfig } from '../../lib/ui/motion';

export function FeatureDock({
  layout = 'tabs',
  panels,
  defaultActive,
  onPanelChange,
  className,
  headerSlot,
  footerSlot,
  sidebarSlot,
  enableSearch = false,
  enableCommandPalette = false,
  animationPreset = 'smooth',
}: FeatureDockProps) {
  const [activePanel, setActivePanel] = useState<string | null>(
    defaultActive || panels[0] || null
  );
  const [loadedPanels, setLoadedPanels] = useState<Record<string, ComponentType<PanelProps>>>({});
  const [isLoading, setIsLoading] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { prefersReducedMotion } = useMotion();
  const motionConfig = getMotionConfig(prefersReducedMotion ? 'none' : animationPreset);

  // Load panel component lazily
  const loadPanel = async (panelId: string) => {
    if (loadedPanels[panelId] || isLoading[panelId]) return;

    setIsLoading(prev => ({ ...prev, [panelId]: true }));

    try {
      const registration = panelRegistry[panelId];
      if (registration) {
        const module = await registration.component();
        setLoadedPanels(prev => ({ ...prev, [panelId]: module.default }));
      }
    } catch (error) {
      console.error(`Failed to load panel ${panelId}:`, error);
    } finally {
      setIsLoading(prev => ({ ...prev, [panelId]: false }));
    }
  };

  // Handle panel change
  const handlePanelChange = (panelId: string) => {
    setActivePanel(panelId);
    onPanelChange?.(panelId);
    loadPanel(panelId);
  };

  // Load initial panel
  useEffect(() => {
    if (activePanel) {
      loadPanel(activePanel);
    }
  }, [activePanel]);

  // Command palette keyboard shortcut
  useEffect(() => {
    if (!enableCommandPalette) return;

    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [enableCommandPalette]);

  // Filter panels by search
  const filteredPanels = panels.filter(panelId => {
    if (!searchQuery) return true;
    const metadata = getPanelMetadata(panelId);
    return (
      metadata?.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      metadata?.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // Render panel component
  const renderPanel = (panelId: string) => {
    const PanelComponent = loadedPanels[panelId];
    const metadata = getPanelMetadata(panelId);

    if (isLoading[panelId]) {
      return <PanelLoadingSkeleton />;
    }

    if (!PanelComponent) {
      return null;
    }

    return (
      <Suspense fallback={<PanelLoadingSkeleton />}>
        <PanelComponent
          isActive={activePanel === panelId}
          onClose={() => setDrawerOpen(false)}
          metadata={metadata}
        />
      </Suspense>
    );
  };

  // Render based on layout mode
  const renderLayout = () => {
    switch (layout) {
      case 'tabs':
        return <TabsLayout />;
      case 'accordion':
        return <AccordionLayout />;
      case 'drawer':
        return <DrawerLayout />;
      case 'resizable':
        return <ResizableLayout />;
      case 'grid':
        return <GridLayout />;
      default:
        return <TabsLayout />;
    }
  };

  // Tabs Layout
  function TabsLayout() {
    return (
      <Tabs value={activePanel || undefined} onValueChange={handlePanelChange} className="w-full">
        <TabsList className="w-full justify-start border-b rounded-none bg-transparent p-0">
          {filteredPanels.map(panelId => {
            const metadata = getPanelMetadata(panelId);
            const Icon = metadata?.icon;
            return (
              <TabsTrigger
                key={panelId}
                value={panelId}
                className="gap-2 data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
              >
                {Icon && <Icon className="w-4 h-4" />}
                {metadata?.title}
                {metadata?.badge && (
                  <span className="ml-1 px-1.5 py-0.5 text-xs bg-primary/10 rounded-full">
                    {metadata.badge}
                  </span>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>

        <AnimatePresence mode="wait">
          {filteredPanels.map(panelId => (
            <TabsContent key={panelId} value={panelId} className="mt-6">
              <motion.div
                {...motionConfig}
                key={panelId}
              >
                {renderPanel(panelId)}
              </motion.div>
            </TabsContent>
          ))}
        </AnimatePresence>
      </Tabs>
    );
  }

  // Accordion Layout
  function AccordionLayout() {
    return (
      <Accordion type="single" collapsible className="w-full">
        {filteredPanels.map(panelId => {
          const metadata = getPanelMetadata(panelId);
          const Icon = metadata?.icon;
          return (
            <AccordionItem key={panelId} value={panelId}>
              <AccordionTrigger
                onClick={() => handlePanelChange(panelId)}
                className="hover:bg-accent/50 px-4"
              >
                <div className="flex items-center gap-2">
                  {Icon && <Icon className="w-4 h-4" />}
                  <span>{metadata?.title}</span>
                  {metadata?.badge && (
                    <span className="ml-2 px-1.5 py-0.5 text-xs bg-primary/10 rounded-full">
                      {metadata.badge}
                    </span>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <motion.div {...motionConfig}>
                  {renderPanel(panelId)}
                </motion.div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    );
  }

  // Drawer Layout
  function DrawerLayout() {
    return (
      <div className="flex flex-col h-full">
        <div className="border-b p-4">
          <Button
            variant="outline"
            onClick={() => setDrawerOpen(true)}
            className="w-full justify-start gap-2"
          >
            <Menu className="w-4 h-4" />
            Open Features
          </Button>
        </div>

        {activePanel && (
          <div className="flex-1 overflow-auto p-6">
            <motion.div {...motionConfig}>
              {renderPanel(activePanel)}
            </motion.div>
          </div>
        )}

        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetContent side="left" className="w-80">
            <SheetHeader>
              <SheetTitle>Features</SheetTitle>
            </SheetHeader>
            <nav className="mt-6 space-y-1">
              {filteredPanels.map(panelId => {
                const metadata = getPanelMetadata(panelId);
                const Icon = metadata?.icon;
                return (
                  <Button
                    key={panelId}
                    variant={activePanel === panelId ? 'secondary' : 'ghost'}
                    className="w-full justify-start gap-2"
                    onClick={() => {
                      handlePanelChange(panelId);
                      setDrawerOpen(false);
                    }}
                  >
                    {Icon && <Icon className="w-4 h-4" />}
                    {metadata?.title}
                    {metadata?.badge && (
                      <span className="ml-auto px-1.5 py-0.5 text-xs bg-primary/10 rounded-full">
                        {metadata.badge}
                      </span>
                    )}
                  </Button>
                );
              })}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    );
  }

  // Resizable Layout (simplified - full implementation would use react-resizable-panels)
  function ResizableLayout() {
    return (
      <div className="flex h-full gap-4">
        <div className="w-64 border-r pr-4 flex-shrink-0">
          <nav className="space-y-1">
            {filteredPanels.map(panelId => {
              const metadata = getPanelMetadata(panelId);
              const Icon = metadata?.icon;
              return (
                <Button
                  key={panelId}
                  variant={activePanel === panelId ? 'secondary' : 'ghost'}
                  className="w-full justify-start gap-2"
                  onClick={() => handlePanelChange(panelId)}
                >
                  {Icon && <Icon className="w-4 h-4" />}
                  {metadata?.title}
                </Button>
              );
            })}
          </nav>
        </div>
        <div className="flex-1 overflow-auto">
          <AnimatePresence mode="wait">
            {activePanel && (
              <motion.div {...motionConfig} key={activePanel}>
                {renderPanel(activePanel)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // Grid Layout
  function GridLayout() {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPanels.map((panelId, index) => {
          const metadata = getPanelMetadata(panelId);
          const Icon = metadata?.icon;
          return (
            <motion.div
              key={panelId}
              {...motionConfig}
              transition={{ ...motionConfig.transition, delay: index * 0.05 }}
              className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="p-4 border-b bg-accent/50">
                <div className="flex items-center gap-2">
                  {Icon && <Icon className="w-5 h-5" />}
                  <h3 className="font-semibold">{metadata?.title}</h3>
                </div>
                {metadata?.description && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {metadata.description}
                  </p>
                )}
              </div>
              <div className="p-4">
                {renderPanel(panelId)}
              </div>
            </motion.div>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn('feature-dock', className)}>
      {/* Header Slot */}
      {headerSlot && <div className="mb-4">{headerSlot}</div>}

      {/* Search */}
      {enableSearch && (
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search features..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div className="flex gap-4">
        {sidebarSlot && <div className="w-64 flex-shrink-0">{sidebarSlot}</div>}
        <div className="flex-1">{renderLayout()}</div>
      </div>

      {/* Footer Slot */}
      {footerSlot && <div className="mt-4">{footerSlot}</div>}

      {/* Command Palette Hint */}
      {enableCommandPalette && (
        <div className="fixed bottom-4 right-4 text-xs text-muted-foreground bg-background border rounded-md px-2 py-1 shadow-sm">
          <kbd className="px-1.5 py-0.5 bg-accent rounded">⌘K</kbd> to search
        </div>
      )}
    </div>
  );
}

// Loading skeleton for panels
function PanelLoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 bg-accent rounded w-1/3" />
      <div className="h-4 bg-accent rounded w-2/3" />
      <div className="h-32 bg-accent rounded" />
      <div className="h-4 bg-accent rounded w-1/2" />
    </div>
  );
}
