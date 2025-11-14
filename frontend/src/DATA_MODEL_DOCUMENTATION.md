# Timeless Love - Data Model Documentation

## Architecture Overview

**Database Type:** Key-Value Store (KV)  
**Table:** `kv_store_b79fc48d` (Supabase Postgres)  
**Access Method:** `/utils/supabase/kv_store.tsx`

The application uses a **flexible document-based data model** stored in a KV table. All data is stored as JSON documents with structured keys.

---

## Data Entities & Key Patterns

### 1. **User Profiles**

#### Parent User
**Key Pattern:** `user:{userId}`

```typescript
{
  id: string;                    // Supabase Auth user ID
  email: string;
  displayName: string;
  role: "parent";
  planId: string;                // "basic" | "ai_plus" | "helicopter_parent"
  subscriptionStatus: string;    // "trial" | "active" | "cancelled" | "inactive"
  subscriptionId?: string;       // Stripe subscription ID
  phone?: string;
  createdAt: string;             // ISO 8601
  convertedFromTrial?: boolean;
  trialData?: {
    trialStartDate: string;
    trialEndDate: string;
    engagementScore: number;
    featureAdoptionScore: number;
  };
}
```

#### Child User
**Key Pattern:** `user:{userId}`

```typescript
{
  id: string;
  displayName: string;
  role: "child";
  dateOfBirth: string;
  favoriteColor: string;         // Security question
  petName: string;               // Security question
  parentEmail: string;
  parentId?: string;
  status: "active" | "pending_parent";
  createdAt: string;
}
```

---

### 2. **Trial Clients**

**Key Pattern:** `trial_client:{userId}`  
**Index Key:** `trial_client_by_email:{email}` → userId  
**Index List:** `trial_clients_index` → [userId, ...]

```typescript
{
  id: string;                    // User ID
  email: string;
  displayName: string;
  phone: string;
  planId: string;
  status: "active" | "inactive" | "converted" | "cancelled";
  
  // Trial metadata
  trialStartDate: string;
  trialEndDate: string;
  trialDaysRemaining: number;
  
  // Feature engineering data for profiling
  numberOfChildren: number;
  childrenAges: string;
  intendedUse: string;
  referralSource: string;
  
  // Engagement tracking
  signupDate: string;
  lastLoginDate: string | null;
  loginCount: number;
  memoriesUploaded: number;
  memoriesViewed: number;
  childrenAdded: number;
  featuresUsed: string[];        // Array of feature names
  aiInteractions: number;
  
  // Conversion likelihood scoring
  engagementScore: number;       // 0-100
  featureAdoptionScore: number;  // 0-100
  conversionLikelihood: "unknown" | "low" | "medium" | "high";
  
  // Payment info
  stripeCustomerId: string | null;
  stripePaymentMethodId: string | null;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  convertedAt: string | null;
}
```

---

### 3. **Memories**

**Key Pattern:** `memory:{memoryId}`  
**Parent Index:** `parent_memories:{parentId}` → [memoryId, ...]  
**Child Index:** `child_memories:{childId}` → [memoryId, ...]

```typescript
{
  id: string;                    // UUID
  parentId: string;              // Creator user ID
  title: string;
  description: string;
  fileUrl: string;               // GCS or Supabase signed URL
  filePath: string;              // Storage path
  fileType: string;              // MIME type
  tags: string[];
  
  // Release configuration
  releaseMode: "immediate" | "timed" | "age_unlock";
  recipientId: string;           // Child user ID
  unlockAge: number | null;      // Age for age_unlock mode
  releaseDate: string;           // ISO 8601
  
  // Status tracking
  status: "safe" | "pending" | "processing";
  processingStage: "complete" | "uploaded" | "enriching" | "moderating" | "encrypting";
  isReleased: boolean;
  deliveredAt: string | null;
  
  // Metadata
  metadata: {
    fileSize: number;
    originalName: string;
  };
  
  // AI Enrichment
  enrichment: {
    aiCaption: string;
    detectedObjects: string[];
    emotionalTone: string;
    ageAppropriate: boolean;
    suggestedTags: string[];
  };
  
  createdAt: string;
}
```

---

### 4. **Delivery Schedules**

**Key Pattern:** `schedule:{scheduleId}`  
**Lookup:** `memory_schedule:{memoryId}` → scheduleId

```typescript
{
  id: string;                    // UUID
  memoryId: string;
  releaseDate: string;
  releaseMode: "immediate" | "timed" | "age_unlock";
  unlockAge: number | null;
  status: "scheduled" | "delivered" | "cancelled";
  createdAt: string;
}
```

---

### 5. **Child Invitations**

#### Child-initiated (waiting for parent to join)
**Key Pattern:** `invitation:{invitationId}`  
**Lookup:** `pending_invitations:{parentEmail}` → [invitationId, ...]

```typescript
{
  id: string;
  parentEmail: string;
  childId: string;
  childName: string;
  status: "pending" | "accepted" | "expired";
  createdAt: string;
  acceptedAt?: string;
  expiresAt: string;             // 30 days from creation
}
```

#### Parent-initiated
**Key Pattern:** `parent_invitation:{parentId}:{invitationId}`  
**Lookup:** `invitation_by_email:{childEmail}` → invitationId  
**Lookup:** `child_invitation:{childEmail}` → invitation data

```typescript
{
  id: string;
  parentId: string;
  parentEmail: string;
  parentName: string;
  childName: string;
  childEmail: string;
  message: string;
  status: "pending" | "accepted" | "cancelled" | "expired";
  createdAt: string;
  acceptedAt?: string;
  cancelledAt?: string;
  expiresAt: string;
}
```

---

### 6. **Parent-Child Relationships**

**Key Pattern:** `parent_children:{parentId}` → [childId, ...]

```typescript
string[]  // Array of child user IDs
```

---

### 7. **Notifications**

**Key Pattern:** `parent_notification:{parentEmail}` or `parent_notification:{parentEmail}:{timestamp}`

```typescript
{
  type: "child_invitation" | "child_joined" | "memory_viewed" | "system";
  childName?: string;
  childId?: string;
  message: string;
  invitationId?: string;
  createdAt: string;
}
```

---

### 8. **Stripe Sessions**

#### Checkout Sessions
**Key Pattern:** `checkout_session:{sessionId}`

```typescript
{
  userId: string;
  planId: string;
  email: string;
  status: "pending" | "completed" | "cancelled";
  createdAt: string;
  completedAt?: string;
}
```

#### Trial Setup Sessions
**Key Pattern:** `trial_setup_session:{sessionId}`

```typescript
{
  userId: string;
  planId: string;
  email: string;
  status: "pending" | "completed";
  createdAt: string;
  completedAt?: string;
}
```

---

## Indexes & Lookup Patterns

### User Lookups
```
user:{userId} → User profile
trial_client:{userId} → Trial client data
trial_client_by_email:{email} → userId
```

### Parent-Child Relationships
```
parent_children:{parentId} → [childId, ...]
user:{childId}.parentId → parentId
user:{childId}.parentEmail → parentEmail
```

### Memory Access
```
parent_memories:{parentId} → [memoryId, ...]
child_memories:{childId} → [memoryId, ...]
memory:{memoryId} → Memory data
memory_schedule:{memoryId} → scheduleId
```

### Invitations
```
pending_invitations:{parentEmail} → [invitationId, ...]
invitation:{invitationId} → Invitation data
parent_invitation:{parentId}:{invitationId} → Invitation data
invitation_by_email:{email} → invitationId
child_invitation:{email} → Invitation data
```

### Trial Management
```
trial_clients_index → [userId, ...]
trial_client:{userId} → Trial client data
trial_client_by_email:{email} → userId
trial_setup_session:{sessionId} → Setup session data
```

---

## External Data Stores

### Supabase Storage (Bucket: `make-b79fc48d-memories`)
- **Purpose:** Fallback file storage for memories
- **Path Pattern:** `{userId}/{memoryId}-{filename}`
- **Access:** Signed URLs (1 year validity)

### Google Cloud Storage (GCS)
- **Service:** `gcs_service.tsx`
- **Purpose:** Primary blob storage for media files
- **Path Pattern:** `users/{userId}/memories/{memoryId}/{filename}`
- **Status:** Stubbed (not connected in current environment)

### Pinecone Vector Database
- **Service:** `pinecone_service.tsx`
- **Purpose:** Vector search for memories (AI-powered search)
- **Status:** Stubbed (not connected in current environment)

### MongoDB
- **Service:** `mongodb_service.tsx`
- **Purpose:** Document storage for analytics/complex queries
- **Status:** Stubbed (not connected in current environment)

---

## Data Relationships Diagram

```
PARENT USER
  ├─ planId → "basic" | "ai_plus" | "helicopter_parent"
  ├─ subscriptionStatus → "trial" | "active" | "cancelled"
  ├─ parent_children:{parentId} → [childId1, childId2, ...]
  ├─ parent_memories:{parentId} → [memoryId1, memoryId2, ...]
  └─ parent_invitation:{parentId}:{invitationId} → Invitations sent

CHILD USER
  ├─ parentId → Parent user ID
  ├─ parentEmail → Parent email (for linking)
  ├─ child_memories:{childId} → [memoryId1, memoryId2, ...]
  └─ status → "active" | "pending_parent"

MEMORY
  ├─ parentId → Creator
  ├─ recipientId → Child recipient
  ├─ memory_schedule:{memoryId} → scheduleId
  ├─ fileUrl → Supabase/GCS signed URL
  └─ enrichment → AI metadata

TRIAL CLIENT
  ├─ trialStartDate / trialEndDate
  ├─ engagementScore → 0-100
  ├─ conversionLikelihood → "low" | "medium" | "high"
  └─ stripeCustomerId → Stripe customer reference
```

---

## Query Patterns

### Get all memories for a parent
```typescript
const memoryIds = await kv.get(`parent_memories:{parentId}`);
const memories = await Promise.all(
  memoryIds.map(id => kv.get(`memory:{id}`))
);
```

### Get released memories for a child
```typescript
const memoryIds = await kv.get(`child_memories:{childId}`);
const memories = await Promise.all(
  memoryIds.map(id => kv.get(`memory:{id}`))
);
// Filter by releaseDate <= now
```

### Get all children for a parent
```typescript
const childIds = await kv.get(`parent_children:{parentId}`);
const children = await Promise.all(
  childIds.map(id => kv.get(`user:{id}`))
);
```

### Find trial clients by conversion likelihood
```typescript
const allTrialClientIds = await kv.get('trial_clients_index');
const trialClients = await Promise.all(
  allTrialClientIds.map(id => kv.get(`trial_client:{id}`))
);
const highConversion = trialClients.filter(
  tc => tc.conversionLikelihood === 'high'
);
```

---

## Data Integrity Considerations

### ✅ Current Safeguards
- All IDs are UUIDs (collision-resistant)
- Timestamps are ISO 8601 strings
- Email uniqueness enforced by Supabase Auth
- Parent-child relationships use email matching
- Signed URLs auto-refresh on access

### ⚠️ Potential Issues
1. **No cascading deletes** - Deleting a user doesn't clean up related data
2. **No referential integrity** - Keys can point to non-existent records
3. **Array indexes can grow unbounded** - `parent_memories` arrays could get very large
4. **No transactions** - Multi-step updates could fail partially
5. **Duplicate invitations possible** - Multiple pending invitations to same email

### 🔧 Recommended Data Cleanup Jobs (Future)
- Expire old invitations (>30 days)
- Clean up orphaned memories
- Archive inactive trial clients
- Refresh expired signed URLs
- Consolidate notification records

---

## Scalability Notes

### Current Limits
- **KV Store:** Suitable for 10,000s of records
- **Array indexes:** Become slow with >1000 items per user
- **Signed URLs:** Need periodic refresh (1 year expiry)

### Future Optimizations
- Paginate large arrays (memories, children)
- Use timestamp-based keys for notifications
- Implement LRU caching for frequently accessed records
- Consider moving analytics to MongoDB for complex queries
- Archive old memories to cold storage

---

## Security Model

### Authentication
- Supabase Auth handles user credentials
- JWT tokens for API authentication
- Role-based access (parent/child)

### Authorization
- Parents can only access their own memories
- Children can only see released memories
- Email matching for parent-child linking

### Data Privacy
- End-to-end encryption (planned)
- Private Supabase Storage bucket
- Signed URLs with expiration
- Age-appropriate content filtering

---

## Summary

The **KV-based data model** is:
- ✅ **Flexible** - Easy to add new properties
- ✅ **Fast** - Direct key lookups
- ✅ **Simple** - No complex joins
- ⚠️ **Limited** - No complex queries or transactions
- ⚠️ **Manual indexing** - Must maintain lookup keys manually

This architecture is **ideal for prototyping** and supports all current features. For production scale, consider:
1. Migrating to proper relational tables
2. Adding indexes for common queries
3. Implementing cascading deletes
4. Adding data validation constraints
