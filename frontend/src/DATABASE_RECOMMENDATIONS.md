# Database Architecture Recommendations

## Current State: KV Store

✅ **What's Working Well:**
- Fast prototyping and iteration
- Flexible schema changes
- Simple data access patterns
- No complex migrations needed
- Good for current scale (<10k users)

⚠️ **Current Limitations:**
- No ACID transactions
- No referential integrity
- No complex queries/joins
- Manual index maintenance
- Limited querying capabilities
- No cascade operations

---

## Data Model Health Check

### ✅ **Well-Structured Entities**

#### 1. User Profiles
- Clear separation of parent/child roles
- Comprehensive trial tracking
- Good engagement metrics

#### 2. Trial Client System
- Rich feature engineering data
- Conversion scoring built-in
- Comprehensive tracking

#### 3. Memory System
- Complete metadata capture
- AI enrichment structure
- Multiple release modes supported

### ⚠️ **Areas Needing Attention**

#### 1. Invitation System
**Issue:** Complex with overlapping patterns
```
Current: 4 different invitation key patterns
- invitation:{id}
- pending_invitations:{email}
- parent_invitation:{parentId}:{id}
- child_invitation:{email}
```
**Recommendation:** Consolidate to single pattern with status field

#### 2. Memory Access Lists
**Issue:** Arrays can grow unbounded
```
Current: parent_memories:{parentId} → [id1, id2, ..., id1000+]
```
**Problem:** Performance degrades with >1000 memories
**Recommendation:** Use paginated keys or timestamp-based sharding

#### 3. Notification System
**Issue:** Inconsistent key patterns
```
Current: 
- parent_notification:{email}
- parent_notification:{email}:{timestamp}
```
**Recommendation:** Always use timestamp suffix for pagination

---

## KV Store Optimization Strategies

### 1. **Implement Key Sharding**

For large arrays, shard by date:
```typescript
// Instead of:
parent_memories:{parentId} → [id1, id2, ..., id1000]

// Use:
parent_memories:{parentId}:2024-01 → [id1, id2, ...]
parent_memories:{parentId}:2024-02 → [id3, id4, ...]
parent_memories_index:{parentId} → ["2024-01", "2024-02", ...]
```

### 2. **Add TTL for Temporary Data**

```typescript
// Invitations expire after 30 days
invitation:{id} → { ...data, expiresAt: "2024-12-15" }

// Cleanup job needed to delete expired
```

### 3. **Denormalize for Common Queries**

```typescript
// Add summary stats for dashboards
parent_stats:{parentId} → {
  totalMemories: 25,
  totalChildren: 3,
  storageUsed: 1234567,
  lastUpload: "2024-11-10",
}
```

---

## Missing Critical Features

### 🔴 **High Priority**

#### 1. Data Cleanup & Maintenance
**Missing:**
- No expired invitation cleanup
- No orphaned record cleanup
- No signed URL refresh job

**Recommendation:**
```typescript
// Add scheduled job endpoint
app.post('/make-server-b79fc48d/cleanup-expired-data', async (c) => {
  // Delete invitations older than 30 days
  // Refresh signed URLs older than 6 months
  // Archive inactive trial clients
});
```

#### 2. Data Backup & Recovery
**Missing:**
- No backup strategy
- No point-in-time recovery
- No audit trail

**Recommendation:**
- Use Supabase built-in backups
- Log all destructive operations
- Implement soft deletes

#### 3. Parent-Child Unlinking
**Missing:**
- No way to remove a child from parent
- No way to transfer child to different parent

**Recommendation:**
```typescript
// Add endpoint
app.post('/make-server-b79fc48d/unlink-child', async (c) => {
  // Remove from parent_children array
  // Update child.parentId to null
  // Update child.status to "pending_parent"
});
```

### 🟡 **Medium Priority**

#### 4. Memory Deletion
**Missing:**
- Deleting memory doesn't remove from child_memories array
- Deleting memory doesn't delete from storage

**Current Gap:**
```typescript
// If memory is deleted, it leaves orphaned references
await kv.del(`memory:{memoryId}`);
// But still exists in:
// - parent_memories:{parentId}
// - child_memories:{childId}
// - Supabase/GCS storage
```

**Recommendation:**
```typescript
app.delete('/make-server-b79fc48d/delete-memory/:memoryId', async (c) => {
  const memory = await kv.get(`memory:{memoryId}`);
  
  // 1. Delete from storage
  await supabase.storage.from(BUCKET_NAME).remove([memory.filePath]);
  
  // 2. Remove from parent array
  const parentMemories = await kv.get(`parent_memories:{memory.parentId}`);
  const filtered = parentMemories.filter(id => id !== memoryId);
  await kv.set(`parent_memories:{memory.parentId}`, filtered);
  
  // 3. Remove from child array
  const childMemories = await kv.get(`child_memories:{memory.recipientId}`);
  const filteredChild = childMemories.filter(id => id !== memoryId);
  await kv.set(`child_memories:{memory.recipientId}`, filteredChild);
  
  // 4. Delete memory record
  await kv.del(`memory:{memoryId}`);
  
  // 5. Delete schedule
  const scheduleId = await kv.get(`memory_schedule:{memoryId}`);
  await kv.del(`schedule:{scheduleId}`);
  await kv.del(`memory_schedule:{memoryId}`);
});
```

#### 5. Search & Filtering
**Missing:**
- Can't search memories by tag
- Can't filter by date range
- Can't search by child

**Current Limitation:**
Must fetch ALL memories and filter in application code

**Recommendation:**
```typescript
// Add tag index
tag_index:{tag} → [memoryId1, memoryId2, ...]

// On memory creation
for (const tag of memory.tags) {
  const taggedMemories = await kv.get(`tag_index:{tag}`) || [];
  taggedMemories.push(memoryId);
  await kv.set(`tag_index:{tag}`, taggedMemories);
}
```

### 🟢 **Nice to Have**

#### 6. Analytics Aggregations
**Missing:**
- Total storage per user
- Upload trends over time
- Most used features

**Recommendation:**
Use MongoDB service for analytics queries (already stubbed)

#### 7. Activity Feed
**Missing:**
- Recent activity timeline
- Memory view tracking
- Child engagement metrics

---

## Proposed Index Additions

```typescript
// For efficient queries, add these indexes:

// 1. Scheduled memories by date
scheduled_memories:2024-11-15 → [memoryId1, memoryId2, ...]

// 2. Memories by tag
tag_index:{tag} → [memoryId1, memoryId2, ...]

// 3. High-value trial clients
trial_high_conversion → [userId1, userId2, ...]

// 4. Active trials expiring soon
trials_expiring:2024-11-15 → [userId1, userId2, ...]

// 5. Recent activity by user
user_activity:{userId}:{date} → [event1, event2, ...]
```

---

## Data Validation Needs

### Current State: No Validation
All validation happens in application code (endpoints)

### Recommended Validation Layer

```typescript
// Create validation schemas
const UserProfileSchema = {
  id: { type: 'string', required: true },
  email: { type: 'string', required: true, format: 'email' },
  role: { type: 'string', enum: ['parent', 'child'] },
  // ... etc
};

const MemorySchema = {
  id: { type: 'string', required: true },
  parentId: { type: 'string', required: true },
  releaseMode: { type: 'string', enum: ['immediate', 'timed', 'age_unlock'] },
  // ... etc
};

// Validate before saving
function validateAndSave(key: string, data: any, schema: any) {
  const errors = validate(data, schema);
  if (errors.length > 0) {
    throw new Error(`Validation failed: ${errors.join(', ')}`);
  }
  return kv.set(key, data);
}
```

---

## Migration Path (If Moving to Relational DB)

### Phase 1: Dual Write
```typescript
// Write to both KV and SQL
await kv.set(`user:{userId}`, userProfile);
await sql.insert('users').values(userProfile);
```

### Phase 2: Read from SQL, Fallback to KV
```typescript
let user = await sql.query('SELECT * FROM users WHERE id = ?', [userId]);
if (!user) {
  user = await kv.get(`user:{userId}`);
}
```

### Phase 3: Full Migration
```typescript
// Migrate all KV data to SQL
const allUsers = await kv.getByPrefix('user:');
for (const user of allUsers) {
  await sql.insert('users').values(user.value);
}
```

### Recommended SQL Schema (If Migrating)

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  display_name VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('parent', 'child')),
  plan_id VARCHAR(50),
  subscription_status VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Trial clients table
CREATE TABLE trial_clients (
  id UUID PRIMARY KEY REFERENCES users(id),
  trial_start_date TIMESTAMP NOT NULL,
  trial_end_date TIMESTAMP NOT NULL,
  engagement_score INTEGER DEFAULT 0,
  conversion_likelihood VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Memories table
CREATE TABLE memories (
  id UUID PRIMARY KEY,
  parent_id UUID REFERENCES users(id) ON DELETE CASCADE,
  recipient_id UUID REFERENCES users(id),
  title VARCHAR(500) NOT NULL,
  file_url TEXT NOT NULL,
  release_mode VARCHAR(20) NOT NULL,
  release_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Parent-child relationships
CREATE TABLE parent_children (
  parent_id UUID REFERENCES users(id) ON DELETE CASCADE,
  child_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (parent_id, child_id)
);

-- Indexes
CREATE INDEX idx_memories_parent ON memories(parent_id);
CREATE INDEX idx_memories_recipient ON memories(recipient_id);
CREATE INDEX idx_memories_release_date ON memories(release_date);
CREATE INDEX idx_trial_end_date ON trial_clients(trial_end_date);
```

---

## Immediate Action Items

### 🔴 Critical (Do Now)
1. ✅ Document current data model (DONE)
2. ⬜ Add memory deletion endpoint with cleanup
3. ⬜ Add invitation expiration cleanup job
4. ⬜ Implement signed URL refresh

### 🟡 Important (Do Soon)
5. ⬜ Add parent-child unlinking
6. ⬜ Implement memory search by tag
7. ⬜ Add data validation layer
8. ⬜ Create admin dashboard for data health

### 🟢 Enhancement (Future)
9. ⬜ Add analytics aggregations
10. ⬜ Implement activity feed
11. ⬜ Consider MongoDB integration for complex queries
12. ⬜ Add automated backup verification

---

## Summary

**Current Architecture: ✅ GOOD for MVP/Prototype**

The KV store approach is:
- Fast to develop with
- Flexible for changes
- Simple to understand
- Adequate for current scale

**Recommendations:**
1. ✅ Keep KV store for now (it's working!)
2. 🔧 Add missing CRUD operations (delete, unlink)
3. 🔧 Implement cleanup jobs
4. 📊 Add basic indexes for common queries
5. 🔮 Plan migration path to relational DB at 10k+ users

**When to Consider Migration:**
- More than 10,000 active users
- Complex reporting requirements
- Need for ACID transactions
- Compliance/audit requirements
- Team wants SQL familiarity

**Bottom Line:**
The data model is well-structured and thoughtfully designed. The KV store limitation is a platform constraint, not a design flaw. Focus on adding missing CRUD operations and cleanup jobs rather than migrating databases.
