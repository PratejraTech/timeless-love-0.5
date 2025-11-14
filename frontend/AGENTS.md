# 🤖 AGENTS.md - Frontend Architecture Guide for OpenCode

**Purpose:** Comprehensive frontend architecture documentation for AI-assisted backend integration  
**Audience:** OpenCode AI agent, backend developers merging frontend into Python backend  
**Status:** Complete and ready for integration  
**Last Updated:** November 13, 2024

---

## 📋 Table of Contents

1. [Structure: Framework & Folder Layout](#1-structure-framework--folder-layout)
2. [Contracts: TypeScript Types for Backend](#2-contracts-typescript-types-for-backend)
3. [API Layer: Frontend-Backend Communication](#3-api-layer-frontend-backend-communication)
4. [State & Domain Handling](#4-state--domain-handling)
5. [Components: Generic vs Domain-Specific](#5-components-generic-vs-domain-specific)
6. [Config & Environment](#6-config--environment)
7. [Tests: Validation & API Contracts](#7-tests-validation--api-contracts)
8. [Domain Assumptions](#8-domain-assumptions)
9. [Integration Checklist](#9-integration-checklist)

---

# 1. Structure: Framework & Folder Layout

## Framework
**NOT Next.js - This is a React SPA with Vite**

```typescript
// Build System
Framework: React 18+ with TypeScript
Build Tool: Vite (NOT Next.js)
Testing: Vitest + React Testing Library
Styling: Tailwind CSS v4.0
UI Components: shadcn/ui

// Key Dependencies
- react: ^18.x
- react-router: Client-side routing (in App.tsx)
- @supabase/supabase-js: Backend communication
- lucide-react: Icons
- recharts: Charts and analytics
- motion/react (formerly framer-motion): Animations
```

## Folder Structure

```
/
├── App.tsx                           # ⭐ ENTRY POINT - Main router & state
├── index.html                        # HTML entry
├── vitest.config.ts                  # Test configuration
│
├── /components/                      # 🎨 ALL UI COMPONENTS
│   ├── Landing.tsx                   # Landing page
│   ├── ParentDashboard.tsx           # Parent portal
│   ├── ChildDashboard.tsx            # Child portal
│   ├── ParentSignup.tsx              # Parent authentication
│   ├── ChildSignup.tsx               # Child authentication
│   ├── Login.tsx                     # Universal login
│   ├── Admin.tsx                     # Development admin panel
│   ├── Moments.tsx                   # Moments feature
│   ├── AboutPage.tsx                 # About page
│   ├── PrivacyPage.tsx               # Privacy policy
│   ├── PricingPage.tsx               # Pricing plans
│   ├── GetStarted.tsx                # Onboarding flow
│   ├── TrialSignup.tsx               # Trial signup
│   ├── ComingSoon.tsx                # Pre-launch page
│   ├── Header.tsx                    # Global header
│   ├── Footer.tsx                    # Global footer
│   ├── SEOHead.tsx                   # SEO meta tags
│   ├── ThemeProvider.tsx             # Theme context
│   │
│   ├── /children/                    # 👶 Child-specific features
│   │   ├── LetterToFutureSelf.tsx   # Letter to Future Self (REFERENCE IMPL)
│   │   └── FutureLetterBuilder.tsx  # Letter builder component
│   │
│   ├── /feature-dock/                # 🚀 FeatureDock system
│   │   ├── FeatureDock.tsx          # Main dock component
│   │   ├── registry.ts              # Panel registry
│   │   ├── types.ts                 # Dock types
│   │   └── /panels/                 # All dock panels
│   │       ├── UploadPanel.tsx
│   │       ├── MemoriesPanel.tsx
│   │       ├── CalendarPanel.tsx
│   │       ├── GalleryPanel.tsx
│   │       ├── ChildrenPanel.tsx
│   │       ├── AnalyticsPanel.tsx
│   │       ├── SettingsPanel.tsx
│   │       ├── ActivityPanel.tsx
│   │       ├── MomentsPanel.tsx
│   │       └── DocumentsPanel.tsx
│   │
│   ├── /reflections/                 # 💭 Reflections system
│   │   ├── ReflectionsPanel.tsx
│   │   ├── ReflectionEditor.tsx
│   │   ├── ReflectionFeed.tsx
│   │   ├── ReflectionPromptCard.tsx
│   │   ├── ReflectionInsights.tsx
│   │   └── types.ts
│   │
│   └── /ui/                          # 🎨 shadcn/ui components (40+ components)
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── input.tsx
│       ├── form.tsx
│       ├── calendar.tsx
│       ├── chart.tsx
│       └── ... (37 more components)
│
├── /lib/                             # 📚 CORE LIBRARIES
│   ├── /api/
│   │   └── middleware.ts             # ⭐ API MIDDLEWARE (validation layer)
│   │
│   ├── /middleware/                  # 🔒 CRITICAL INTEGRATION FILES
│   │   ├── types.ts                  # ⭐ PUBLIC API CONTRACTS
│   │   ├── client.ts                 # API client implementation
│   │   └── hooks.ts                  # React hooks for API calls
│   │
│   └── /ui/
│       └── motion.ts                 # Animation utilities
│
├── /utils/                           # 🛠️ UTILITIES
│   └── /supabase/
│       ├── client.ts                 # Supabase client singleton
│       └── info.tsx                  # ⚠️ AUTO-GENERATED (projectId, publicAnonKey)
│
├── /styles/
│   └── globals.css                   # Global styles + Tailwind config
│
├── /__tests__/                       # 🧪 TESTS
│   ├── setup.ts                      # Test setup
│   ├── routes.test.tsx               # Route tests
│   ├── feature-dock.test.tsx         # FeatureDock tests
│   └── reflections.test.tsx          # Reflections tests
│
├── /integration/                     # 📖 INTEGRATION DOCS (THIS FOLDER)
│   ├── AGENTS.md                     # ⭐ THIS FILE
│   ├── BACKEND_INTEGRATION_COMPLIANCE.md
│   ├── BACKEND_TEAM_INTEGRATION_GUIDE.md
│   ├── TEST_DATA_SCHEMAS.md
│   ├── test_data.json
│   └── README.md
│
├── /docs/                            # 📚 DOCUMENTATION
│   ├── features/                     # Feature docs
│   ├── brand/                        # Brand guidelines
│   ├── deployment/                   # Deployment docs
│   ├── database/                     # Database docs
│   ├── testing/                      # Testing docs
│   ├── guides/                       # Setup guides
│   ├── summaries/                    # System summaries
│   └── archive/                      # Historical docs
│
├── /supabase/                        # 🔧 BACKEND (CURRENT - TO BE REPLACED)
│   ├── /functions/server/            # Edge functions (will be replaced by Python)
│   │   ├── index.tsx                 # Server entry point
│   │   ├── mongodb_service.tsx       # MongoDB integration
│   │   ├── pinecone_service.tsx      # Vector search
│   │   ├── gcs_service.tsx           # Google Cloud Storage
│   │   ├── guardrails_service.tsx    # Content safety
│   │   ├── moments_routes.tsx        # Moments endpoints
│   │   └── *.test.tsx                # Backend tests
│   │
│   └── /migrations/                  # Database migrations
│
├── /mongodb/
│   ├── schemas.js                    # MongoDB schemas
│   └── README.md
│
├── /terraform/                       # Infrastructure as Code
│   ├── main.tf
│   ├── variables.tf
│   └── outputs.tf
│
└── /guidelines/
    └── Guidelines.md                 # Design system guidelines
```

---

## Routing Strategy

### Client-Side Routing (NOT Server-Side)

```typescript
// App.tsx - Main router component
type ViewType = 
  | 'landing' 
  | 'about' 
  | 'privacy' 
  | 'pricing' 
  | 'get-started' 
  | 'parent-signup' 
  | 'child-signup' 
  | 'login' 
  | 'parent-dashboard' 
  | 'child-dashboard' 
  | 'trial-signup' 
  | 'coming-soon' 
  | 'admin' 
  | 'moments';

// State-based routing (no react-router)
const [currentView, setCurrentView] = useState<ViewType>('landing');

// Conditional rendering
{currentView === 'parent-dashboard' && (
  <ParentDashboard 
    accessToken={accessToken}
    userProfile={userProfile}
    onNavigate={handleNavigate}
  />
)}
```

**Key Points:**
- ❌ NOT using Next.js App Router
- ❌ NOT using react-router-dom
- ✅ Simple state-based view switching
- ✅ All routing logic in App.tsx
- ✅ Components receive navigation callbacks

---

# 2. Contracts: TypeScript Types for Backend

## Location: `/lib/middleware/types.ts`

This is the **single source of truth** for all frontend-backend communication.

## Critical API Request Types

### POST /interactions - Submit Raw Communication

```typescript
export interface IngestEventRequest {
  // REQUIRED: Relationship context
  relationship_id: string;
  
  // REQUIRED: Target recipient's role profile
  to_role_profile_id: string;
  
  // REQUIRED: Raw message content (NO PREPROCESSING!)
  body_text: string;
  
  // OPTIONAL: Event classification
  event_type?: 'message' | 'reflection' | 'future_letter' | 'memory' | 'moment';
  
  // OPTIONAL: User-provided tags only
  topic_tags?: string[];
  
  // OPTIONAL: Points user wants preserved
  must_preserve_points?: string[];
  
  // OPTIONAL: Media references (IDs only)
  media_ids?: string[];
  
  // OPTIONAL: Additional metadata
  metadata?: {
    delivery_date?: string;
    child_age_at_creation?: number;
    prompt_categories?: string[];
    [key: string]: any;
  };
}
```

### GET /timeline - Fetch Messages

```typescript
export interface FetchTimelineRequest {
  relationship_id: string;
  cursor?: string;
  limit?: number;
  event_type?: string;
  date_from?: string;
  date_to?: string;
}

export interface TimelineResponse {
  messages: TimelineMessage[];
  pagination: {
    next_cursor?: string;
    has_more: boolean;
    total_count: number;
  };
}

export interface TimelineMessage {
  message_id: string;
  relationship_id: string;
  event_type: string;
  
  // Already translated content (ready for display)
  display_text: string;
  
  created_at: string;
  delivered_at?: string;
  
  // Resolved by backend
  from_role: 'parent' | 'child';
  from_name: string;
  
  // Optional enrichments
  topic_tags?: string[];
  media_urls?: string[];
  emotional_tone?: string;
  
  is_read: boolean;
  reactions?: Reaction[];
}
```

### GET /memories/similar - Semantic Search

```typescript
export interface MatchMemoriesRequest {
  relationship_id: string;
  
  // Either source memory or query (not both)
  source_memory_id?: string;
  query_text?: string;
  
  limit?: number;
  similarity_threshold?: number;
}

export interface SimilarMemoriesResponse {
  results: SimilarMemory[];
  query_context: {
    query_text?: string;
    source_memory_id?: string;
  };
}

export interface SimilarMemory {
  memory_id: string;
  relationship_id: string;
  snippet: string;
  full_text?: string;
  similarity_score: number;
  created_at: string;
  topic_tags?: string[];
  from_role: 'parent' | 'child';
}
```

## Authentication Types

```typescript
export interface AuthContext {
  person_id: string;
  access_token: string;
  viewing_as?: 'parent' | 'child';
}

export interface ResolvedIdentity {
  person_id: string;
  role_profile_id: string;
  role: 'parent' | 'child';
  display_name: string;
  accessible_relationships: string[];
}
```

## Standard Response Wrapper

```typescript
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  metadata?: {
    timestamp: string;
    request_id: string;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}
```

---

# 3. API Layer: Frontend-Backend Communication

## Location: `/lib/api/middleware.ts`

This is the **ONLY** layer that talks to the backend.

## Architecture

```
Frontend Components
       ↓
   React Hooks (useSubmitInteraction, useFetchTimeline, useSearchMemories)
       ↓
   APIMiddleware Class (singleton)
       ↓
   Validation Layer (validateInteractionRequest)
       ↓
   HTTP Fetch with Auth
       ↓
   Python Backend (POST /interactions, GET /timeline, GET /memories/similar)
```

## APIMiddleware Class

```typescript
export class APIMiddleware {
  private baseUrl: string;
  private accessToken: string | null = null;

  constructor() {
    // Current: Supabase Edge Functions
    this.baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d`;
    
    // ⚠️ REPLACE WITH: Python backend URL
    // this.baseUrl = process.env.VITE_API_BASE_URL || 'https://api.timelesslove.ai';
  }

  setAuth(token: string) {
    this.accessToken = token;
  }

  private getHeaders(): HeadersInit {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.accessToken}`,
    };
  }

  // ⭐ ONLY 3 OPERATIONS
  async submitInteraction(request: InteractionEventRequest): Promise<InteractionEventResponse>
  async fetchTimeline(request: TimelineRequest): Promise<TimelineResponse>
  async searchMemories(request: MemorySearchRequest): Promise<MemorySearchResponse>
}
```

## Validation Middleware

**CRITICAL:** The middleware validates that frontend never sends forbidden fields:

```typescript
function validateInteractionRequest(request: InteractionEventRequest): void {
  // ❌ FORBIDDEN FIELDS (backend determines these)
  const forbiddenFields = [
    'direction',           // Backend resolves from relationship
    'domain',              // Backend infers from context
    'translator_model',    // Backend selects translator
    'emotional_profile',   // Backend determines emotion
    'intent',              // Backend classifies intent
    'safety_tags',         // Backend applies guardrails
    'key_points',          // Backend extracts key points
    'role_mapping',        // Backend resolves roles
    'from_role',           // Backend determines sender
    'translation_state',   // Backend internal state
    'embedding_vector',    // Backend generates embeddings
  ];

  // Throws error if any forbidden field detected
  const foundForbidden = requestKeys.filter(key => 
    forbiddenFields.some(forbidden => 
      key.toLowerCase().includes(forbidden.toLowerCase())
    )
  );

  if (foundForbidden.length > 0) {
    throw new Error(`❌ FORBIDDEN FIELDS DETECTED: ${foundForbidden.join(', ')}`);
  }
}
```

## React Hooks for API Calls

```typescript
// Hook 1: Submit interactions
export function useSubmitInteraction() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (request: InteractionEventRequest) => {
    setIsLoading(true);
    try {
      return await apiMiddleware.submitInteraction(request);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { submit, isLoading, error };
}

// Hook 2: Fetch timeline
export function useFetchTimeline(request: TimelineRequest) {
  const [data, setData] = useState<TimelineResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Auto-fetch when params change
  }, [request.relationship_id, request.cursor]);

  return { data, isLoading, error, refetch };
}

// Hook 3: Search memories
export function useSearchMemories() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = async (request: MemorySearchRequest) => {
    setIsLoading(true);
    try {
      return await apiMiddleware.searchMemories(request);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { search, isLoading, error };
}
```

## Authentication Flow

```typescript
// 1. User signs in (Supabase Auth)
const { data: { session } } = await supabase.auth.signInWithPassword({
  email: 'parent@example.com',
  password: 'password',
});

// 2. Extract access token
const accessToken = session.access_token;

// 3. Set auth in middleware
apiMiddleware.setAuth(accessToken);

// 4. All subsequent API calls automatically include token
const response = await apiMiddleware.submitInteraction({...});
```

---

# 4. State & Domain Handling

## Domain: "Timeless Love" - Family Memory Preservation

The application is built for the **Timeless Love** domain:
- Parents record messages/memories for their children
- Children receive messages based on age gating and delivery schedules
- Platform handles translation, content safety, and emotional enrichment

## Current Domain Representation

### App.tsx - Global State

```typescript
export interface UserProfile {
  id: string;              // person_id
  displayName: string;
  role: UserRole;          // 'parent' | 'child' | 'admin'
  email?: string;
  dateOfBirth?: string;    // For children
  favoriteColor?: string;
  parentEmail?: string;    // For children
}

const [currentView, setCurrentView] = useState<ViewType>('landing');
const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
const [accessToken, setAccessToken] = useState<string | null>(null);
const [loginRole, setLoginRole] = useState<UserRole>(null);
```

### Relationship Context

**Where:** Component props, not global state

```typescript
// Parent Dashboard
<ParentDashboard
  accessToken={accessToken}
  userProfile={userProfile}
  // Children relationships
  children={[
    { id: 'child-1', name: 'Emma', age: 8, relationship_id: 'rel-123' },
    { id: 'child-2', name: 'Noah', age: 5, relationship_id: 'rel-456' },
  ]}
/>

// Child Dashboard
<ChildDashboard
  accessToken={accessToken}
  userProfile={userProfile}
  // Parent relationship
  parentRelationshipId="rel-789"
/>
```

### Domain State Caching

**Current:** No caching layer (direct API calls)

```typescript
// Each component fetches independently
const { data, isLoading } = useFetchTimeline({
  relationship_id: 'rel-123',
  limit: 20,
});
```

**Recommendation for Python Backend:**
Consider adding React Query or SWR for caching:

```typescript
// With React Query (not currently implemented)
const { data, isLoading } = useQuery({
  queryKey: ['timeline', relationshipId],
  queryFn: () => apiMiddleware.fetchTimeline({ relationship_id: relationshipId }),
  staleTime: 5 * 60 * 1000, // 5 minutes
});
```

---

# 5. Components: Generic vs Domain-Specific

## Generic Components (Reusable)

### Location: `/components/ui/` (shadcn/ui)

**40+ generic UI components:**
- `button.tsx` - Button component
- `card.tsx` - Card container
- `dialog.tsx` - Modal dialog
- `input.tsx` - Form input
- `form.tsx` - Form with validation
- `calendar.tsx` - Date picker
- `chart.tsx` - Recharts wrapper
- `table.tsx` - Data table
- `tabs.tsx` - Tab navigation
- `tooltip.tsx` - Tooltips
- ... 30 more

**Usage:**
```typescript
import { Button } from './components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from './components/ui/card';
import { Dialog, DialogTrigger, DialogContent } from './components/ui/dialog';
```

**Design System:**
- Tailwind CSS classes
- Consistent spacing, colors, typography
- Fully accessible (ARIA)
- Mobile-responsive

---

## Domain-Specific Components

### Core Pages

**Location: `/components/` (root level)**

```typescript
// Authentication
ParentSignup.tsx          // Parent account creation
ChildSignup.tsx           // Child account creation
Login.tsx                 // Universal login
TrialSignup.tsx           // 30-day trial signup

// Dashboards
ParentDashboard.tsx       // Parent portal (memory upload, children management)
ChildDashboard.tsx        // Child portal (view memories, timeline)

// Public Pages
Landing.tsx               // Marketing homepage
AboutPage.tsx             // About the platform
PrivacyPage.tsx           // Privacy policy
PricingPage.tsx           // Pricing plans with Stripe
GetStarted.tsx            // Onboarding flow

// Features
Moments.tsx               // Moments feature (photo albums)
Admin.tsx                 // Development admin panel
ComingSoon.tsx            // Pre-launch waitlist
```

### Child-Specific Features

**Location: `/components/children/`**

```typescript
LetterToFutureSelf.tsx    // ⭐ REFERENCE IMPLEMENTATION
FutureLetterBuilder.tsx   // Letter composition UI
```

**LetterToFutureSelf.tsx** is the **reference implementation** for backend integration:
- ✅ Uses `useSubmitInteraction` hook
- ✅ Sends clean, minimal requests
- ✅ Handles loading/error states
- ✅ No LLM calls
- ✅ No internal schema construction

**Example:**
```typescript
const { submit, isLoading, error } = useSubmitInteraction();

const handleSubmit = async () => {
  await submit({
    relationship_id: relationshipId,
    to_role_profile_id: toRoleProfileId,
    body_text: letterText, // Raw user input only
    event_type: 'future_letter',
    metadata: {
      delivery_date: selectedDate,
      prompt_categories: ['future_self'],
    },
  });
};
```

### FeatureDock System

**Location: `/components/feature-dock/`**

Modular panel system for Parent Dashboard:

```typescript
FeatureDock.tsx           // Main container
registry.ts               // Panel registry
types.ts                  // Shared types

/panels/
  UploadPanel.tsx         // Memory upload
  MemoriesPanel.tsx       // Memory browser
  CalendarPanel.tsx       // Delivery scheduling
  GalleryPanel.tsx        // Photo gallery
  ChildrenPanel.tsx       // Child management
  AnalyticsPanel.tsx      // Usage analytics
  SettingsPanel.tsx       // User settings
  ActivityPanel.tsx       // Activity log
  MomentsPanel.tsx        // Moments integration
  DocumentsPanel.tsx      // Document storage
```

**Panel Registration:**
```typescript
// registry.ts
export const PANELS: Record<string, PanelConfig> = {
  upload: {
    id: 'upload',
    title: 'Upload Memory',
    icon: Upload,
    component: UploadPanel,
  },
  memories: {
    id: 'memories',
    title: 'Memories',
    icon: Heart,
    component: MemoriesPanel,
  },
  // ... 8 more panels
};
```

### Reflections System

**Location: `/components/reflections/`**

Parent-side reflections feature:

```typescript
ReflectionsPanel.tsx       // Main panel
ReflectionEditor.tsx       // Compose reflections
ReflectionFeed.tsx         // Browse past reflections
ReflectionPromptCard.tsx   // Writing prompts
ReflectionInsights.tsx     // AI-powered insights
types.ts                   // Reflection types
```

---

## Component Organization Summary

```
Generic (40+):
  /components/ui/*        → shadcn/ui components

Domain-Specific:
  /components/*           → Core pages (12 files)
  /components/children/*  → Child features (2 files)
  /components/feature-dock/* → FeatureDock system (11 files)
  /components/reflections/*  → Reflections system (6 files)

Total Components: 70+
```

---

# 6. Config & Environment

## API URL Configuration

### Current (Supabase Edge Functions)

```typescript
// /utils/supabase/info.tsx (AUTO-GENERATED)
export const projectId = "pziunflbzfrtqdmqjsre";
export const publicAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...";

// /lib/api/middleware.ts
this.baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d`;
```

### For Python Backend Migration

**Create `.env` file:**
```bash
# Python Backend
VITE_API_BASE_URL=https://api.timelesslove.ai
VITE_API_VERSION=v1

# Supabase (for auth only)
VITE_SUPABASE_URL=https://pziunflbzfrtqdmqjsre.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Feature Flags
VITE_ENABLE_GUARDRAILS=true
VITE_ENABLE_AGE_GATING=true
```

**Update middleware.ts:**
```typescript
constructor() {
  // Use environment variable, fallback to Supabase
  this.baseUrl = import.meta.env.VITE_API_BASE_URL 
    || `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d`;
}
```

---

## Build Configuration

### Vite Config

```typescript
// vite.config.ts (create if not exists)
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: process.env.VITE_API_BASE_URL || 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  resolve: {
    alias: {
      '@': '/src',
    },
  },
});
```

### Test Config

```typescript
// vitest.config.ts
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './__tests__/setup.ts',
    css: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
});
```

---

## Deployment Assumptions

### Current Deployment
- **Platform:** Figma Make (development environment)
- **Build:** Vite build → static files
- **Backend:** Supabase Edge Functions (Deno runtime)
- **Auth:** Supabase Auth
- **Storage:** Google Cloud Storage (via backend)
- **Database:** MongoDB Atlas
- **Vector Search:** Pinecone

### Python Backend Deployment

**Frontend:**
- Build with `npm run build`
- Deploy static files to CDN (Vercel, Netlify, Cloudflare Pages)
- Environment variables via deployment platform

**Backend:**
- Python FastAPI/Flask application
- Deploy to GCP Cloud Run, AWS ECS, or similar
- Same 3 endpoints: POST /interactions, GET /timeline, GET /memories/similar
- LangGraph engine for processing
- MongoDB + Pinecone integration

**Authentication:**
- Keep Supabase Auth for user management
- Python backend validates Supabase JWT tokens
- Frontend continues using `supabase.auth.*` methods

---

# 7. Tests: Validation & API Contracts

## Test Framework

```typescript
// Test Stack
Testing: Vitest
DOM Testing: @testing-library/react
Assertions: @testing-library/jest-dom
Mocking: vitest.mock
```

## Test Files

### Location: `/__tests__/`

```typescript
setup.ts               // Test environment setup
routes.test.tsx        // Route navigation tests (70+ assertions)
feature-dock.test.tsx  // FeatureDock system tests
reflections.test.tsx   // Reflections feature tests
```

---

## Route Tests (`routes.test.tsx`)

**Coverage:**
- Landing page rendering
- Navigation between pages (About, Privacy, Pricing, Get Started)
- Authentication flows (Parent Signup, Child Signup, Login)
- Admin page access
- Coming Soon page
- Complete workflow tests (signup, pricing → trial)
- Error handling

**Example:**
```typescript
describe('Application Routes', () => {
  it('should render landing page by default', () => {
    render(<App />);
    expect(screen.getByText(/Preserve precious moments/i)).toBeInTheDocument();
  });

  it('should navigate to About page', async () => {
    render(<App />);
    fireEvent.click(screen.getByText('About'));
    await waitFor(() => {
      expect(screen.getByText(/About Timeless Love/i)).toBeInTheDocument();
    });
  });
});
```

---

## API Contract Validation

### Middleware Validation Tests

**Not yet implemented** - Recommended to add:

```typescript
// __tests__/middleware.test.tsx
describe('API Middleware Validation', () => {
  it('should reject forbidden fields in interaction request', () => {
    expect(() => {
      apiMiddleware.submitInteraction({
        relationship_id: 'rel-123',
        to_role_profile_id: 'role-456',
        body_text: 'Test message',
        direction: 'parent_to_child', // ❌ FORBIDDEN
      });
    }).toThrow(/FORBIDDEN FIELDS DETECTED: direction/);
  });

  it('should accept clean minimal request', async () => {
    const response = await apiMiddleware.submitInteraction({
      relationship_id: 'rel-123',
      to_role_profile_id: 'role-456',
      body_text: 'Test message', // ✅ Clean
    });
    expect(response.interaction_id).toBeDefined();
  });
});
```

### Backend Integration Tests

**Test data available in:**
- `/integration/TEST_DATA_SCHEMAS.md` - 20+ test scenarios
- `/integration/test_data.json` - Postman/Insomnia collection

**Example test cases:**
```json
{
  "name": "POST /interactions - Letter to Future Self",
  "request": {
    "method": "POST",
    "url": "{{baseUrl}}/interactions",
    "headers": {
      "Authorization": "Bearer {{childAccessToken}}"
    },
    "body": {
      "relationship_id": "{{relationshipId}}",
      "to_role_profile_id": "{{childRoleProfileId}}",
      "body_text": "Dear Future Me, when you read this in 10 years...",
      "event_type": "future_letter",
      "metadata": {
        "delivery_date": "2034-11-13T00:00:00Z",
        "child_age_at_creation": 13
      }
    }
  },
  "expected": {
    "status": 200,
    "body": {
      "interaction_id": "string",
      "status": "processed"
    }
  }
}
```

---

## Running Tests

```bash
# All tests
npm test

# Specific test file
npm test routes.test

# Watch mode
npm test -- --watch

# Coverage
npm test -- --coverage

# Backend tests (Deno)
cd supabase/functions/server
deno test --allow-all
```

---

# 8. Domain Assumptions

## Hard-Coded Domain Logic

### 1. Roles: Parent & Child

**Assumption:** Only two roles exist

```typescript
// App.tsx
export type UserRole = 'parent' | 'child' | 'admin' | null;

// /lib/middleware/types.ts
from_role: 'parent' | 'child';
to_role: 'parent' | 'child';
viewing_as?: 'parent' | 'child';
```

**Where Used:**
- Authentication flows (ParentSignup.tsx, ChildSignup.tsx)
- Dashboard routing (ParentDashboard.tsx, ChildDashboard.tsx)
- API requests (all interactions)
- Role-based UI rendering

**To Generalize:**
```typescript
// Replace with:
export type UserRole = string; // 'parent', 'child', 'grandparent', 'teacher', etc.

// Add role configuration:
export interface RoleConfig {
  id: string;
  displayName: string;
  permissions: string[];
  dashboardComponent: ComponentType;
}
```

---

### 2. Relationship Type: Parent-Child

**Assumption:** All relationships are parent-child

```typescript
// Implicit in component structure:
ParentDashboard → manages children
ChildDashboard → views parent memories
```

**Where Used:**
- Dashboard component names
- Navigation flow
- Terminology in UI text
- Age gating logic (assumes child has age)

**To Generalize:**
```typescript
export interface Relationship {
  id: string;
  type: 'parent_child' | 'grandparent_grandchild' | 'mentor_mentee';
  roles: [RoleProfile, RoleProfile];
  permissions: RelationshipPermissions;
}
```

---

### 3. Event Types

**Assumption:** Fixed set of event types

```typescript
// /lib/middleware/types.ts
event_type?: 'message' | 'reflection' | 'future_letter' | 'memory' | 'moment';
```

**Where Used:**
- LetterToFutureSelf.tsx (hardcodes 'future_letter')
- Reflections components (hardcodes 'reflection')
- Moments.tsx (hardcodes 'moment')
- UploadMemoryForm.tsx (hardcodes 'memory')

**To Generalize:**
```typescript
// Backend should define event types dynamically
export interface EventTypeConfig {
  id: string;
  displayName: string;
  icon: IconType;
  allowedRoles: string[];
  form: EventFormConfig;
}

// Frontend fetches: GET /config/event-types
```

---

### 4. Age Gating

**Assumption:** Messages can be locked until child reaches certain age

```typescript
// /lib/middleware/types.ts
unlock_status?: 'unlocked' | 'locked' | 'scheduled';
unlock_date?: string;
```

**Where Used:**
- Timeline message rendering (ChildDashboard.tsx)
- Message upload UI (shows age gate option)
- Backend guardrails (checks child age)

**Domain-Specific:** This is specific to parent-child use case

---

### 5. Delivery Scheduling

**Assumption:** Messages can be scheduled for future delivery

```typescript
metadata?: {
  delivery_date?: string;
  child_age_at_creation?: number;
}
```

**Where Used:**
- LetterToFutureSelf.tsx (date picker for delivery)
- Calendar panel (schedule memories)
- Timeline view (shows scheduled messages)

**Domain-Specific:** Assumes time-based content unlock

---

### 6. Media Attachments

**Assumption:** Messages can have photos/videos

```typescript
media_ids?: string[];
media_urls?: string[];
```

**Where Used:**
- Upload form (file picker)
- Gallery panel (photo browser)
- Moments feature (photo albums)
- Timeline (displays media)

**Partially Generic:** Most messaging systems support media

---

### 7. Emotional Tone

**Assumption:** Messages have emotional classification

```typescript
emotional_tone?: string;
```

**Where Used:**
- Timeline message rendering (shows emotion badge)
- Analytics panel (emotion charts)
- Reflection insights (emotion tracking)

**Domain-Specific:** Tailored to emotional family communication

---

### 8. Topic Tags

**Assumption:** Content can be categorized by topics

```typescript
topic_tags?: string[];
```

**Where Used:**
- Memory upload form (tag selector)
- Timeline filtering (by topic)
- Memory search (topic-based)
- Analytics (topic trends)

**Partially Generic:** Most content systems support tags

---

### 9. Brand Identity: "Timeless Love"

**Hardcoded References:**

```typescript
// Landing.tsx
"Welcome to Timeless Love"
"Preserve precious moments"

// About.tsx
"About Timeless Love"

// Privacy.tsx
"Timeless Love Privacy Policy"

// SEOHead.tsx
title: "Timeless Love - Preserve Memories for Your Children"
```

**Where Used:**
- All page titles
- Meta descriptions
- Footer copyright
- Email templates
- Social media metadata

**To Generalize:**
```typescript
// Create config:
export interface BrandConfig {
  name: string;
  tagline: string;
  logo: string;
  colors: ThemeColors;
}

// Load from: GET /config/brand
```

---

### 10. Trial & Pricing

**Assumption:** Specific pricing tiers with 30-day trial

```typescript
// PricingPage.tsx
const plans = [
  { id: 'basic', name: 'Basic', price: 9.99 },
  { id: 'ai_plus', name: 'AI Plus', price: 19.99 },
  { id: 'premium', name: 'Premium', price: 39.99 },
];

// TrialSignup.tsx
"30-Day Free Trial"
```

**To Generalize:**
- Fetch plans from: GET /config/pricing
- Trial duration configurable
- Stripe integration abstracted

---

## Summary of Domain Assumptions

| Assumption | Where Used | Generalization Needed? |
|------------|------------|------------------------|
| Parent/Child roles | Throughout entire app | ✅ High priority |
| Parent-Child relationships | Dashboard structure | ✅ High priority |
| Event types (5 types) | All API calls | ✅ Medium priority |
| Age gating | Timeline, backend | ⚠️ Domain-specific |
| Delivery scheduling | Upload, calendar | ⚠️ Domain-specific |
| Media attachments | Upload, gallery | ✅ Medium priority |
| Emotional tone | Timeline, analytics | ⚠️ Domain-specific |
| Topic tags | Upload, search | ✅ Low priority |
| "Timeless Love" branding | All pages | ✅ High priority |
| Trial pricing | Pricing, signup | ✅ Medium priority |

---

# 9. Integration Checklist

## For OpenCode / Backend Engineers

### Phase 1: Environment Setup

- [ ] Review folder structure and understand routing strategy
- [ ] Read `/lib/middleware/types.ts` (all API contracts)
- [ ] Read `/lib/api/middleware.ts` (validation layer)
- [ ] Review `/integration/BACKEND_TEAM_INTEGRATION_GUIDE.md`
- [ ] Review `/integration/TEST_DATA_SCHEMAS.md`

### Phase 2: Backend Implementation

- [ ] Create Python backend with 3 endpoints:
  - [ ] POST /interactions
  - [ ] GET /timeline
  - [ ] GET /memories/similar
- [ ] Implement Supabase JWT validation
- [ ] Implement LangGraph processing pipeline
- [ ] Integrate MongoDB for storage
- [ ] Integrate Pinecone for vector search
- [ ] Apply guardrails (content safety)
- [ ] Implement age gating logic
- [ ] Add audit trail logging

### Phase 3: Frontend Integration

- [ ] Update `/lib/api/middleware.ts`:
  - [ ] Change `baseUrl` to Python backend URL
  - [ ] Update endpoint paths if needed
  - [ ] Verify auth header format
- [ ] Create `.env` file with backend URL
- [ ] Test all 3 API operations with real backend
- [ ] Verify validation middleware catches forbidden fields
- [ ] Test error handling and loading states

### Phase 4: Testing

- [ ] Run frontend tests: `npm test`
- [ ] Import `/integration/test_data.json` into Postman
- [ ] Execute all 20+ test cases against Python backend
- [ ] Verify response formats match TypeScript types
- [ ] Test error scenarios (401, 400, 403, 451)
- [ ] Test edge cases (empty, long, special characters)

### Phase 5: Domain Configuration

- [ ] Decide if roles should be configurable (vs hardcoded parent/child)
- [ ] Decide if event types should be dynamic (vs hardcoded 5 types)
- [ ] Decide if branding should be configurable (vs hardcoded "Timeless Love")
- [ ] Update frontend if generalizations are needed

### Phase 6: Deployment

- [ ] Deploy Python backend to production
- [ ] Update frontend environment variables
- [ ] Build frontend: `npm run build`
- [ ] Deploy static files to CDN
- [ ] Configure CORS on backend
- [ ] Set up monitoring and logging
- [ ] Test production endpoints
- [ ] Verify authentication flow end-to-end

---

## Key Files for Integration

### Must Read:
1. `/lib/middleware/types.ts` - API contracts
2. `/lib/api/middleware.ts` - Validation & HTTP client
3. `/integration/BACKEND_TEAM_INTEGRATION_GUIDE.md` - Backend specs
4. `/integration/TEST_DATA_SCHEMAS.md` - Test data
5. `/components/children/LetterToFutureSelf.tsx` - Reference implementation

### Must Modify:
1. `/lib/api/middleware.ts` - Update `baseUrl`
2. Create `.env` - Add backend URL
3. `vite.config.ts` - Add proxy config (optional)

### Must Test:
1. `/__tests__/routes.test.tsx` - All navigation
2. `/integration/test_data.json` - All API scenarios

---

## Critical Requirements

### ❌ Frontend Must NEVER:
- Call LLMs directly (OpenAI, Claude, etc.)
- Construct internal engine schemas
- Determine direction, domain, translator
- Transform backend responses
- Bypass safety/guardrails
- Fabricate IDs or role mappings

### ✅ Frontend Must ALWAYS:
- Send clean, minimal requests
- Include auth token in headers
- Pass raw user input only
- Render translations exactly as returned
- Handle loading/error states
- Respect backend gating decisions

### ✅ Backend Must ALWAYS:
- Validate auth tokens
- Resolve person → role_profile_id
- Determine direction from relationship
- Infer domain from context
- Select appropriate translator
- Run LangGraph processing
- Apply guardrails
- Enforce age gating
- Store audit trail
- Return role-appropriate views

---

## Contact & Support

**Questions?**
- Review `/integration/README.md`
- Check `/docs/` folder for detailed documentation
- See `/integration/BACKEND_INTEGRATION_COMPLIANCE.md` for compliance rules

**Reference Implementation:**
- `/components/children/LetterToFutureSelf.tsx` - Perfect example of API usage

**Test Data:**
- `/integration/test_data.json` - Import into Postman
- `/integration/TEST_DATA_SCHEMAS.md` - 20+ test scenarios

---

## Summary

**Frontend Architecture:**
- React SPA (NOT Next.js)
- Vite build tool
- Client-side routing in App.tsx
- TypeScript throughout
- Tailwind CSS + shadcn/ui
- Vitest for testing

**API Layer:**
- 3 endpoints only: POST /interactions, GET /timeline, GET /memories/similar
- Validation middleware prevents forbidden fields
- React hooks for API calls
- Supabase Auth for authentication

**Domain:**
- "Timeless Love" family memory platform
- Parent-child relationships (hardcoded)
- 5 event types (hardcoded)
- Age gating and delivery scheduling
- Emotional tone and topic tags

**Integration:**
- Update `baseUrl` in middleware.ts
- Backend validates Supabase JWT
- Frontend sends clean requests only
- Backend handles all LLM/LangGraph processing
- Test with provided test data

---

**Document Version:** 1.0  
**Created:** November 13, 2024  
**For:** OpenCode AI Agent & Backend Engineering Team  
**Status:** ✅ Complete and Ready for Integration
