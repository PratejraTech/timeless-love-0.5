# Timeless Love - Entity Relationship Diagram

## Visual Data Model

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        TIMELESS LOVE DATA MODEL                          │
│                     Key-Value Store Architecture                         │
└─────────────────────────────────────────────────────────────────────────┘


┌──────────────────────┐
│    PARENT USER       │
│  user:{userId}       │
├──────────────────────┤
│ • id (UUID)          │
│ • email              │
│ • displayName        │
│ • role: "parent"     │
│ • planId             │───┐
│ • subscriptionStatus │   │
│ • subscriptionId     │   │
│ • createdAt          │   │
└──────┬───────────────┘   │
       │                   │
       │ creates           │
       │                   │
       ▼                   │
┌──────────────────────┐   │
│      MEMORY          │   │
│  memory:{memoryId}   │   │
├──────────────────────┤   │
│ • id (UUID)          │   │
│ • parentId ──────────┼───┘
│ • title              │
│ • description        │
│ • fileUrl            │───┐
│ • filePath           │   │
│ • tags[]             │   │
│ • releaseMode        │   │
│ • releaseDate        │   │
│ • recipientId ───────┼───┼───┐
│ • status             │   │   │
│ • enrichment {...}   │   │   │
│ • createdAt          │   │   │
└──────┬───────────────┘   │   │
       │                   │   │
       │ scheduled via     │   │
       │                   │   │
       ▼                   │   │
┌──────────────────────┐   │   │
│     SCHEDULE         │   │   │
│  schedule:{id}       │   │   │
├──────────────────────┤   │   │
│ • id (UUID)          │   │   │
│ • memoryId           │   │   │
│ • releaseDate        │   │   │
│ • releaseMode        │   │   │
│ • status             │   │   │
│ • createdAt          │   │   │
└──────────────────────┘   │   │
                           │   │
                           │   │
┌──────────────────────┐   │   │
│  SUPABASE STORAGE    │◄──┘   │
│  or GOOGLE CLOUD     │       │
├──────────────────────┤       │
│ Bucket:              │       │
│ make-b79fc48d-       │       │
│    memories          │       │
│                      │       │
│ Path:                │       │
│ {userId}/            │       │
│   {memoryId}-        │       │
│     {filename}       │       │
└──────────────────────┘       │
                               │
                               │
┌──────────────────────┐       │
│    CHILD USER        │◄──────┘
│  user:{userId}       │
├──────────────────────┤
│ • id (UUID)          │
│ • displayName        │
│ • role: "child"      │
│ • dateOfBirth        │
│ • favoriteColor      │
│ • petName            │
│ • parentEmail        │
│ • parentId           │
│ • status             │
│ • createdAt          │
└──────▲───────────────┘
       │
       │ linked to
       │
┌──────┴───────────────┐
│  PARENT_CHILDREN     │
│  parent_children:    │
│    {parentId}        │
├──────────────────────┤
│ [childId1,           │
│  childId2,           │
│  childId3, ...]      │
└──────────────────────┘


════════════════════════════════════════════════════════════════════════════
                           INVITATION FLOWS
════════════════════════════════════════════════════════════════════════════

FLOW 1: Child Joins First (Parent Doesn't Exist)
────────────────────────────────────────────────────

    ┌─────────────┐
    │    CHILD    │
    │   signs up  │
    └──────┬──────┘
           │
           ▼
    ┌──────────────────┐
    │   INVITATION     │
    │  invitation:{id} │
    ├──────────────────┤
    │ • parentEmail    │
    │ • childId        │
    │ • childName      │
    │ • status:        │
    │   "pending"      │
    └────────┬─────────┘
             │
             │ indexed by
             │
             ▼
    ┌──────────────────────┐
    │ PENDING_INVITATIONS  │
    │ pending_invitations: │
    │   {parentEmail}      │
    ├──────────────────────┤
    │ [invitationId1,      │
    │  invitationId2, ...] │
    └──────────────────────┘


FLOW 2: Parent Invites Child
─────────────────────────────

    ┌─────────────┐
    │   PARENT    │
    │   invites   │
    └──────┬──────┘
           │
           ▼
    ┌──────────────────────┐
    │  PARENT_INVITATION   │
    │  parent_invitation:  │
    │    {parentId}:{id}   │
    ├──────────────────────┤
    │ • parentId           │
    │ • childEmail         │
    │ • childName          │
    │ • message            │
    │ • status: "pending"  │
    └────────┬─────────────┘
             │
             │ indexed by
             │
             ▼
    ┌──────────────────────┐
    │ INVITATION_BY_EMAIL  │
    │ invitation_by_email: │
    │   {childEmail}       │
    ├──────────────────────┤
    │ → invitationId       │
    └──────────────────────┘


══════════════════════��═════════════════════════════════════════════════════
                         TRIAL CLIENT SYSTEM
════════════════════════════════════════════════════════════════════════════

    ┌─────────────────────────┐
    │   TRIAL_CLIENT          │
    │  trial_client:{userId}  │
    ├─────────────────────────┤
    │ Trial Metadata:         │
    │ • trialStartDate        │
    │ • trialEndDate          │
    │ • trialDaysRemaining    │
    │                         │
    │ Feature Engineering:    │
    │ • numberOfChildren      │
    │ • childrenAges          │
    │ • intendedUse           │
    │ • referralSource        │
    │                         │
    │ Engagement Tracking:    │
    │ • loginCount            │
    │ • memoriesUploaded      │
    │ • memoriesViewed        │
    │ • childrenAdded         │
    │ • featuresUsed[]        │
    │ • aiInteractions        │
    │                         │
    │ Conversion Scoring:     │
    │ • engagementScore       │──┐
    │ • featureAdoptionScore  │  │ ML-ready data
    │ • conversionLikelihood  │◄─┘ for prediction
    │                         │
    │ Payment:                │
    │ • stripeCustomerId      │
    │ • stripePaymentMethodId │
    └─────────┬───────────────┘
              │
              │ indexed by
              │
              ▼
    ┌─────────────────────────┐
    │ TRIAL_CLIENTS_INDEX     │
    │ trial_clients_index     │
    ├─────────────────────────┤
    │ [userId1, userId2, ...] │
    └─────────────────────────┘


════════════════════════════════════════════════════════════════════════════
                         STRIPE INTEGRATION
════════════════════════════════════════════════════════════════════════════

    ┌─────────────────────────┐
    │  CHECKOUT_SESSION       │
    │  checkout_session:      │
    │    {sessionId}          │
    ├─────────────────────────┤
    │ • userId                │
    │ • planId                │
    │ • email                 │
    │ • status: "pending"     │
    │ • createdAt             │
    └─────────┬───────────────┘
              │
              │ webhook updates
              │
              ▼
    ┌─────────────────────────┐
    │      USER               │
    │  subscriptionStatus =   │
    │       "active"          │
    └─────────────────────────┘


    ┌─────────────────────────┐
    │ TRIAL_SETUP_SESSION     │
    │ trial_setup_session:    │
    │   {sessionId}           │
    ├─────────────────────────┤
    │ • userId                │
    │ • planId                │
    │ • email                 │
    │ • status: "pending"     │
    │ • createdAt             │
    └─────────┬───────────────┘
              │
              │ webhook updates
              │
              ▼
    ┌─────────────────────────┐
    │   TRIAL_CLIENT          │
    │ stripeCustomerId = ...  │
    │ stripePaymentMethodId   │
    └─────────────────────────┘


════════════════════════════════════════════════════════════════════════════
                         INDEX & LOOKUP PATTERNS
════════════════════════════════════════════════════════════════════════════

USER LOOKUPS
────────────
user:{userId} ────────────────► Single user profile
trial_client:{userId} ────────► Trial client data
trial_client_by_email:{email}─► userId


MEMORY ACCESS
─────────────
parent_memories:{parentId} ───► [memoryId1, memoryId2, ...]
child_memories:{childId} ─────► [memoryId1, memoryId2, ...]
memory:{memoryId} ────────────► Memory data
memory_schedule:{memoryId} ───► scheduleId
schedule:{scheduleId} ────────► Schedule data


PARENT-CHILD RELATIONSHIPS
──────────────────────────
parent_children:{parentId} ───► [childId1, childId2, ...]
user:{childId}.parentId ──────► parentId
user:{childId}.parentEmail ───► parentEmail


INVITATIONS
───────────
pending_invitations:{parentEmail} ──► [invitationId1, ...]
invitation:{invitationId} ──────────► Invitation data
parent_invitation:{parentId}:{id} ──► Parent-sent invitation
invitation_by_email:{email} ────────► invitationId
child_invitation:{email} ───────────► Invitation data


NOTIFICATIONS
─────────────
parent_notification:{parentEmail} ──────────► Notification data
parent_notification:{parentEmail}:{timestamp}► Timestamped notification


STRIPE SESSIONS
───────────────
checkout_session:{sessionId} ──────► Checkout session data
trial_setup_session:{sessionId} ───► Trial setup session data


TRIAL MANAGEMENT
────────────────
trial_clients_index ───────────────► [userId1, userId2, ...]
trial_client:{userId} ─────────────► Trial client data
trial_client_by_email:{email} ─────► userId


════════════════════════════════════════════════════════════════════════════
                      RECOMMENDED FUTURE INDEXES
════════════════════════════════════════════════════════════════════════════

TAG SEARCH (for filtering memories)
────────────────────────────────────
tag_index:{tag} ──────────────────► [memoryId1, memoryId2, ...]


DATE SHARDING (for scalable memory lists)
────────────────���────────────────────────
parent_memories:{parentId}:2024-11 ► [memoryId1, ...]
parent_memories:{parentId}:2024-12 ► [memoryId3, ...]
parent_memories_index:{parentId} ──► ["2024-11", "2024-12"]


SCHEDULED RELEASES (for delivery system)
────────────────────────────────────────
scheduled_memories:2024-11-15 ─────► [memoryId1, memoryId2, ...]


EXPIRING TRIALS (for reminder emails)
─────────────────────────────────────
trials_expiring:2024-11-15 ────────► [userId1, userId2, ...]


STATS DENORMALIZATION (for dashboards)
──────────────────────────────────────
parent_stats:{parentId} ───────────► {
                                      totalMemories: 25,
                                      totalChildren: 3,
                                      storageUsed: 1234567,
                                      lastUpload: "2024-11-10"
                                     }


════════════════════════════════════════════════════════════════════════════
                        DATA FLOW EXAMPLES
════════════════════════════════════════════════════════════════════════════

PARENT CREATES MEMORY FOR CHILD
────────────────────────────────

1. Parent uploads file → Supabase Storage / GCS
2. Create memory record → memory:{memoryId}
3. Add to parent list → parent_memories:{parentId}.push(memoryId)
4. Add to child list → child_memories:{childId}.push(memoryId)
5. Create schedule → schedule:{scheduleId}
6. Link schedule → memory_schedule:{memoryId} = scheduleId
7. Index for search → tag_index:{tag}.push(memoryId)
8. Track in HubSpot → trackMemoryUpload()
9. Send confirmation → sendMemoryUploadConfirmation()


CHILD VIEWS RELEASED MEMORY
────────────────────────────

1. Get child's memories → child_memories:{childId}
2. For each memoryId → memory:{memoryId}
3. Check release date → memory.releaseDate <= now
4. Refresh signed URL → createSignedUrl(memory.filePath)
5. Return released memories
6. Track engagement → update trial_client engagement scores


TRIAL EXPIRES AND CONVERTS
──────────────────────────

1. Cron job finds → trial_client where trialEndDate = today
2. Send reminder → sendTrialReminderEmail(7 days, 3 days, 1 day)
3. On payment → Stripe webhook updates trial_client
4. Create full account → user:{userId} with subscriptionStatus = "active"
5. Track conversion → HubSpot.trackTrialConversion()
6. Send confirmation → sendSubscriptionConfirmation()


════════════════════════════════════════════════════════════════════════════
                          KEY DESIGN PATTERNS
════════════════════════════════════════════════════════════════════════════

1. ARRAY INDEXES
   └─ Store lists of IDs for one-to-many relationships
   └─ Example: parent_memories:{parentId} → [memoryId1, memoryId2]

2. LOOKUP KEYS
   └─ Create reverse indexes for fast lookups
   └─ Example: trial_client_by_email:{email} → userId

3. COMPOSITE KEYS
   └─ Namespace keys by entity type
   └─ Example: parent_invitation:{parentId}:{invitationId}

4. DENORMALIZATION
   └─ Store computed values to avoid expensive queries
   └─ Example: parent_stats:{parentId} → { totalMemories: 25 }

5. SOFT DELETES
   └─ Mark records as deleted instead of removing
   └─ Example: memory.deleted = true, memory.deletedAt = "..."

6. SIGNED URLS
   └─ Generate temporary access tokens for private files
   └─ Example: createSignedUrl(filePath, 31536000) // 1 year


════════════════════════════════════════════════════════════════════════════
