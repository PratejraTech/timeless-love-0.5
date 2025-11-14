# 🎯 FeatureDock Documentation

**Created:** November 12, 2024  
**Status:** ✅ **FULLY IMPLEMENTED**  
**Purpose:** Consolidate multi-page features into a single animated, composable surface

---

## 📋 Overview

**FeatureDock** is a sophisticated feature container that consolidates functionality typically spread across multiple pages into a unified, well-laid-out interface with:

- **5 Layout Modes:** Tabs, Accordion, Drawer, Resizable, Grid
- **Lazy Loading:** Code-split panels load on demand
- **Animations:** Framer Motion with reduced-motion support
- **Accessibility:** Full ARIA support, keyboard navigation
- **TypeScript:** Strongly typed throughout
- **Composable:** Slots for headers, footers, sidebars
- **Search:** Built-in panel filtering
- **Command Palette:** ⌘K quick navigation

---

## 🎯 Core Concepts

### **1. Panels**
Self-contained feature components that can be:
- Lazy loaded on demand
- Displayed in any layout mode
- Searched and filtered
- Animated with presets

### **2. Registry**
Central registration system that:
- Maps panel IDs to components
- Stores metadata (title, icon, order)
- Enables lazy imports
- Manages panel discovery

### **3. Layout Modes**
Five different rendering strategies:
- **Tabs:** Horizontal tab navigation
- **Accordion:** Collapsible sections
- **Drawer:** Side sheet with panel list
- **Resizable:** Sidebar + content panes
- **Grid:** Card-based grid layout

### **4. Motion System**
Animation tokens and presets:
- Duration tokens (instant → slower)
- Easing functions (linear → bounce)
- Animation presets (none → snappy)
- Reduced motion support

---

## 🔧 Architecture

```
components/feature-dock/
├── FeatureDock.tsx          # Core container component
├── types.ts                 # TypeScript definitions
├── registry.ts              # Panel registration
└── panels/                  # Individual panels
    ├── MemoriesPanel.tsx
    ├── MomentsPanel.tsx
    ├── UploadPanel.tsx
    ├── ChildrenPanel.tsx
    ├── AnalyticsPanel.tsx
    ├── CalendarPanel.tsx
    ├── ActivityPanel.tsx
    ├── SettingsPanel.tsx
    ├── GalleryPanel.tsx
    └── DocumentsPanel.tsx

lib/ui/
└── motion.ts                # Motion tokens & provider

app/feature-dock-demo/
└── page.tsx                 # Demo page (Next.js App Router)
```

---

## 🚀 Quick Start

### **Basic Usage**

```tsx
import { FeatureDock } from '@/components/feature-dock/FeatureDock';
import { MotionProvider } from '@/lib/ui/motion';

export default function MyPage() {
  return (
    <MotionProvider>
      <FeatureDock
        layout="tabs"
        panels={['memories', 'moments', 'upload']}
        defaultActive="memories"
      />
    </MotionProvider>
  );
}
```

### **With All Features**

```tsx
<FeatureDock
  layout="tabs"
  panels={['memories', 'moments', 'upload', 'children', 'analytics']}
  defaultActive="memories"
  onPanelChange={(panelId) => console.log('Changed to:', panelId)}
  enableSearch={true}
  enableCommandPalette={true}
  animationPreset="smooth"
  headerSlot={<CustomHeader />}
  footerSlot={<CustomFooter />}
  sidebarSlot={<CustomSidebar />}
  className="my-custom-class"
/>
```

---

## 📚 API Reference

### **FeatureDock Props**

```typescript
interface FeatureDockProps {
  // Layout configuration
  layout?: 'tabs' | 'accordion' | 'drawer' | 'resizable' | 'grid';
  
  // Panel configuration
  panels: string[];              // Array of panel IDs from registry
  defaultActive?: string;        // Initially active panel
  
  // Callbacks
  onPanelChange?: (panelId: string) => void;
  
  // Customization slots
  headerSlot?: ReactNode;        // Custom header content
  footerSlot?: ReactNode;        // Custom footer content
  sidebarSlot?: ReactNode;       // Custom sidebar (resizable mode)
  
  // Features
  enableSearch?: boolean;        // Enable panel search
  enableCommandPalette?: boolean; // Enable ⌘K shortcut
  
  // Animation
  animationPreset?: 'smooth' | 'snappy' | 'subtle' | 'none';
  
  // Styling
  className?: string;
}
```

### **Panel Interface**

```typescript
interface PanelProps {
  isActive?: boolean;            // Whether panel is currently active
  onClose?: () => void;          // Close callback (drawer mode)
  onAction?: (action: string, data?: any) => void;
  metadata?: PanelMetadata;      // Panel metadata from registry
}
```

### **Panel Metadata**

```typescript
interface PanelMetadata {
  id: string;                    // Unique identifier
  title: string;                 // Display name
  description?: string;          // Description for search
  icon?: ComponentType;          // Lucide icon component
  badge?: string | number;       // Badge content (notifications, count)
  order?: number;                // Sort order
  defaultOpen?: boolean;         // Default state (accordion)
  minWidth?: number;             // Min width (resizable)
  maxWidth?: number;             // Max width (resizable)
  defaultWidth?: number;         // Default width (resizable)
}
```

---

## 🎨 Layout Modes

### **Tabs Layout**

```tsx
<FeatureDock layout="tabs" panels={['memories', 'moments']} />
```

**Features:**
- Horizontal tab navigation
- Active tab highlighted with border
- Tab icons and badges
- Smooth panel transitions

**Best For:**
- Desktop experiences
- 3-7 panels
- Frequent switching

---

### **Accordion Layout**

```tsx
<FeatureDock layout="accordion" panels={['memories', 'moments']} />
```

**Features:**
- Collapsible sections
- Single panel open at a time
- Click to expand/collapse
- Compact vertical layout

**Best For:**
- Mobile experiences
- Many panels (8+)
- Occasional access

---

### **Drawer Layout**

```tsx
<FeatureDock layout="drawer" panels={['memories', 'moments']} />
```

**Features:**
- Side sheet navigation
- Full panel list in drawer
- Active panel in main area
- Clean, minimal interface

**Best For:**
- Mobile-first
- Navigation-heavy apps
- Full-screen panels

---

### **Resizable Layout**

```tsx
<FeatureDock layout="resizable" panels={['memories', 'moments']} />
```

**Features:**
- Sidebar navigation
- Main content area
- Fixed sidebar width
- Side-by-side layout

**Best For:**
- Desktop apps
- Power users
- Multi-tasking

---

### **Grid Layout**

```tsx
<FeatureDock layout="grid" panels={['memories', 'moments']} />
```

**Features:**
- Card-based grid
- All panels visible
- Responsive columns
- Dashboard-like

**Best For:**
- Dashboards
- Overview screens
- 4-6 panels

---

## 🎭 Animation System

### **Motion Tokens**

```typescript
import { motionDuration, motionEasing } from '@/lib/ui/motion';

// Duration (ms)
motionDuration.instant  // 0
motionDuration.fast     // 150
motionDuration.base     // 250
motionDuration.slow     // 350
motionDuration.slower   // 500

// Easing
motionEasing.linear     // [0, 0, 1, 1]
motionEasing.easeIn     // [0.4, 0, 1, 1]
motionEasing.easeOut    // [0, 0, 0.2, 1]
motionEasing.easeInOut  // [0.4, 0, 0.2, 1]
motionEasing.spring     // [0.68, -0.55, 0.265, 1.55]
motionEasing.bounce     // [0.68, -0.6, 0.32, 1.6]
```

### **Animation Presets**

```typescript
// Subtle fade
animationPreset="subtle"
// opacity: 0 → 1

// Smooth slide + fade
animationPreset="smooth"
// opacity: 0 → 1, y: 8 → 0

// Snappy scale + fade
animationPreset="snappy"
// opacity: 0 → 1, scale: 0.95 → 1

// No animation
animationPreset="none"
```

### **Reduced Motion Support**

```tsx
import { MotionProvider, useMotion } from '@/lib/ui/motion';

// Wrap app in provider
<MotionProvider defaultPreset="smooth">
  <App />
</MotionProvider>

// Access in components
const { prefersReducedMotion } = useMotion();
```

**Automatic behavior:**
- Detects `prefers-reduced-motion` media query
- Switches to `none` preset automatically
- Updates on system preference change

---

## 🔌 Panel Registry

### **Register a Panel**

```typescript
// components/feature-dock/registry.ts

import { PanelRegistry } from './types';
import { Heart } from 'lucide-react';

export const panelRegistry: PanelRegistry = {
  myPanel: {
    metadata: {
      id: 'myPanel',
      title: 'My Panel',
      description: 'A custom panel',
      icon: Heart,
      order: 1,
      badge: '5',
    },
    component: () => import('./panels/MyPanel'),
  },
};
```

### **Create a Panel Component**

```typescript
// components/feature-dock/panels/MyPanel.tsx

import { PanelProps } from '../types';

export default function MyPanel({ isActive, metadata }: PanelProps) {
  return (
    <div>
      <h2>{metadata?.title}</h2>
      <p>Panel content goes here</p>
    </div>
  );
}
```

**Panel Best Practices:**
- Use default export
- Accept PanelProps interface
- Handle isActive state
- Keep self-contained
- Avoid side effects in render

---

## 🎨 Customization

### **Header Slot**

```tsx
const header = (
  <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 rounded-lg">
    <h1 className="text-white">Custom Header</h1>
  </div>
);

<FeatureDock headerSlot={header} />
```

### **Footer Slot**

```tsx
const footer = (
  <div className="text-center text-sm text-muted-foreground">
    © 2024 Timeless Love
  </div>
);

<FeatureDock footerSlot={footer} />
```

### **Sidebar Slot** (Resizable mode)

```tsx
const sidebar = (
  <Card className="p-4">
    <h3>Quick Actions</h3>
    <Button>Action 1</Button>
    <Button>Action 2</Button>
  </Card>
);

<FeatureDock layout="resizable" sidebarSlot={sidebar} />
```

---

## 🔍 Search & Command Palette

### **Enable Search**

```tsx
<FeatureDock enableSearch={true} panels={['memories', 'moments']} />
```

**Features:**
- Searches panel titles
- Searches panel descriptions
- Filters panel list in real-time
- Clear button

### **Enable Command Palette**

```tsx
<FeatureDock enableCommandPalette={true} panels={['memories', 'moments']} />
```

**Features:**
- ⌘K (Mac) or Ctrl+K (Windows) shortcut
- Shows hint in bottom-right
- Quick panel navigation
- Keyboard-driven

---

## ♿ Accessibility

### **Keyboard Navigation**

**Tabs Layout:**
- `Tab` - Navigate between tabs
- `Enter/Space` - Activate tab
- `Arrow Left/Right` - Previous/next tab

**Accordion Layout:**
- `Tab` - Navigate between accordion triggers
- `Enter/Space` - Expand/collapse section

**Drawer Layout:**
- `Tab` - Navigate drawer items
- `Escape` - Close drawer

**Command Palette:**
- `⌘K / Ctrl+K` - Open palette
- `Escape` - Close palette
- `Arrow Up/Down` - Navigate items
- `Enter` - Select item

### **ARIA Support**

```tsx
// Tabs automatically include:
role="tablist"
role="tab"
role="tabpanel"
aria-selected={isActive}
aria-labelledby={tabId}

// Accordion includes:
role="region"
aria-expanded={isOpen}
aria-controls={contentId}

// Drawer includes:
role="dialog"
aria-modal="true"
aria-labelledby={titleId}
```

### **Focus Management**

- Proper focus trapping in drawer
- Focus restoration on close
- Visible focus indicators
- Skip links for screen readers

---

## 📦 Available Panels

| Panel ID | Title | Description |
|----------|-------|-------------|
| `memories` | Memories | View and manage uploaded memories |
| `moments` | Moments | Virtues, values, and special moments |
| `upload` | Upload | Upload new memories and moments |
| `children` | Children | Manage children and relationships |
| `analytics` | Analytics | Insights and usage statistics |
| `calendar` | Calendar | Scheduled releases and milestones |
| `activity` | Activity | Recent activity and notifications |
| `settings` | Settings | Account and privacy settings |
| `gallery` | Gallery | Visual gallery of all memories |
| `documents` | Documents | Important documents and files |

---

## 🧪 Testing

### **Panel Loading**

```tsx
// Test lazy loading
it('loads panel on demand', async () => {
  render(<FeatureDock panels={['memories']} />);
  
  // Panel not loaded initially
  expect(screen.queryByText('Your Memories')).not.toBeInTheDocument();
  
  // Click tab to load
  fireEvent.click(screen.getByText('Memories'));
  
  // Panel loads
  await waitFor(() => {
    expect(screen.getByText('Your Memories')).toBeInTheDocument();
  });
});
```

### **Layout Switching**

```tsx
it('switches layouts', () => {
  const { rerender } = render(
    <FeatureDock layout="tabs" panels={['memories']} />
  );
  
  expect(screen.getByRole('tablist')).toBeInTheDocument();
  
  rerender(<FeatureDock layout="accordion" panels={['memories']} />);
  
  expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { expanded: false })).toBeInTheDocument();
});
```

### **Accessibility**

```tsx
it('is keyboard accessible', () => {
  render(<FeatureDock layout="tabs" panels={['memories', 'moments']} />);
  
  const firstTab = screen.getByText('Memories');
  firstTab.focus();
  
  // Arrow right to next tab
  fireEvent.keyDown(firstTab, { key: 'ArrowRight' });
  
  expect(screen.getByText('Moments')).toHaveFocus();
});
```

---

## 🎯 Performance

### **Lazy Loading**

- Panels load only when activated
- Code-split with dynamic imports
- Suspense fallback during load
- Loading skeleton shown

### **Bundle Size**

```
FeatureDock (core):     ~8 KB
Motion system:          ~2 KB
Panel registry:         ~1 KB
Individual panels:      ~2-4 KB each
```

### **Optimization Tips**

1. **Limit initial panels** - Load 3-5 panels max initially
2. **Lazy load heavy panels** - Analytics, gallery
3. **Memoize callbacks** - Use `useCallback` for `onPanelChange`
4. **Reduce motion** - Respect user preferences
5. **Virtualize long lists** - In panels with many items

---

## 🎨 Styling

### **Tailwind Classes**

```tsx
<FeatureDock className="bg-white rounded-lg shadow-lg p-6" />
```

### **CSS Variables**

```css
.feature-dock {
  --dock-spacing: 1.5rem;
  --dock-radius: 0.75rem;
  --dock-border: 1px solid hsl(var(--border));
}
```

### **shadcn/ui Integration**

Uses shadcn/ui components:
- `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`
- `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`
- `Sheet`, `SheetContent`, `SheetHeader`, `SheetTitle`
- `Button`, `Input`, `Card`, `Badge`

---

## 🚀 Demo Page

**Access:** `/feature-dock-demo`

**Features:**
- Live layout switching
- Animation preset selector
- All 10 panels available
- Search and command palette enabled
- Custom header slot
- Interactive controls

**Try it:**
1. Switch between layouts
2. Change animation presets
3. Use search to filter panels
4. Press ⌘K for command palette
5. Test keyboard navigation

---

## 📝 Examples

### **Minimal Example**

```tsx
import { FeatureDock } from '@/components/feature-dock/FeatureDock';

export default function Page() {
  return (
    <FeatureDock
      layout="tabs"
      panels={['memories', 'upload']}
    />
  );
}
```

### **Full-Featured Example**

```tsx
import { FeatureDock } from '@/components/feature-dock/FeatureDock';
import { MotionProvider } from '@/lib/ui/motion';
import { Card } from '@/components/ui/card';

export default function Page() {
  const header = (
    <Card className="p-4 bg-gradient-to-r from-purple-500 to-pink-500">
      <h1 className="text-white">Timeless Love</h1>
    </Card>
  );

  return (
    <MotionProvider defaultPreset="smooth">
      <FeatureDock
        layout="tabs"
        panels={[
          'memories',
          'moments',
          'upload',
          'children',
          'analytics',
          'settings',
        ]}
        defaultActive="memories"
        headerSlot={header}
        enableSearch={true}
        enableCommandPalette={true}
        animationPreset="smooth"
        onPanelChange={(id) => console.log('Switched to:', id)}
      />
    </MotionProvider>
  );
}
```

---

## 🎉 Summary

**FeatureDock Status:** ✅ **FULLY FUNCTIONAL**

**What's Included:**
- ✅ 5 layout modes (tabs, accordion, drawer, resizable, grid)
- ✅ 10 pre-built panels
- ✅ Lazy loading with code splitting
- ✅ Framer Motion animations
- ✅ Reduced motion support
- ✅ Full TypeScript types
- ✅ Accessibility (ARIA, keyboard)
- ✅ Search functionality
- ✅ Command palette (⌘K)
- ✅ Composable slots (header, footer, sidebar)
- ✅ Panel registry system
- ✅ Demo page with live controls

**Ready to Use:**
- Import and use immediately
- Customize layouts and animations
- Add custom panels
- Extend with slots
- Integrate with existing Timeless Love pages

**Next Steps:**
1. Visit `/feature-dock-demo` to try it out
2. Explore different layouts
3. Test animations and accessibility
4. Create custom panels
5. Integrate into your application

---

**Document Version:** 1.0  
**Last Updated:** November 12, 2024
