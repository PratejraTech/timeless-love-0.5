# 🔌 Backend Team Integration Guide

**For:** Backend Engineers Implementing LangGraph Engine  
**From:** Frontend Team  
**Date:** November 12, 2024  
**Status:** ✅ **FRONTEND READY FOR INTEGRATION**

---

## 🎯 Quick Start

The frontend is **production-ready** and waiting for three backend endpoints to be implemented. Everything is compliant with the Unified Blueprint and enforces all required constraints.

---

## 📋 What We Need From You

### **3 Backend Endpoints:**

```
POST   /make-server-b79fc48d/interactions
GET    /make-server-b79fc48d/timeline
GET    /make-server-b79fc48d/memories/similar
```

That's it! The frontend is designed to work with exactly these three operations.

---

## 📦 1. POST /interactions

### **What We Send:**

```json
{
  "relationship_id": "rel-abc123",
  "to_role_profile_id": "role-child-xyz",
  "body_text": "I remember the day you were born. You were so tiny and perfect.",
  "metadata": {
    "event_type": "letter_to_future_self",
    "topic_tags": ["memory", "birth", "family"],
    "must_preserve_points": [
      "You were so tiny",
      "It was a sunny morning"
    ],
    "media_ids": ["media-1", "media-2"]
  }
}
```

### **Headers We Include:**

```
Content-Type: application/json
Authorization: Bearer <access_token>
```

### **What We NEVER Send:**

❌ `direction` - You determine from auth + relationship  
❌ `domain` - You infer from context  
❌ `translator_model` - You select  
❌ `from_role_profile_id` - You resolve from auth token  
❌ `emotional_profile` - You analyze  
❌ `intent` - You classify  
❌ `safety_tags` - You compute  
❌ Any internal engine fields  

### **What You Must Do:**

1. **Validate Auth Token**
   ```typescript
   const { data: { user }, error } = await supabase.auth.getUser(accessToken);
   if (!user) return 401;
   ```

2. **Resolve Identity**
   ```typescript
   // From auth token, determine:
   const person_id = user.id;
   const from_role_profile_id = resolveRoleProfile(person_id, relationship_id);
   ```

3. **Determine Direction**
   ```typescript
   // Based on roles in relationship:
   const direction = determineDirection(
     from_role_profile_id,
     to_role_profile_id,
     relationship_id
   );
   // Result: 'A_TO_B' or 'B_TO_A'
   ```

4. **Infer Domain**
   ```typescript
   // From relationship configuration:
   const domain = inferDomain(relationship_id);
   // Result: 'family', 'education', etc.
   ```

5. **Select Translator**
   ```typescript
   // Based on direction + domain + role types:
   const translator = selectTranslator(direction, domain, roles);
   // Result: 'parent_child_v2', 'teacher_student_v1', etc.
   ```

6. **Run LangGraph**
   ```typescript
   const result = await langGraphEngine.process({
     interaction_id: uuid(),
     direction,
     domain,
     translator,
     raw_input: body_text,
     metadata,
     relationship_id,
     from_role_profile_id,
     to_role_profile_id
   });
   ```

7. **Apply Guardrails**
   ```typescript
   const guardrailsResult = await guardrails.check({
     content: result.translation,
     target_age: getTargetAge(to_role_profile_id),
     relationship_type: getRelationshipType(relationship_id)
   });

   if (!guardrailsResult.approved) {
     return {
       interaction_id: result.id,
       status: 'failed',
       error: 'Content did not pass safety checks'
   };
   ```

8. **Store Everything**
   ```typescript
   await mongodb.interactions.insertOne({
     interaction_id: result.id,
     relationship_id,
     from_role_profile_id,
     to_role_profile_id,
     direction,
     domain,
     translator_used: translator,
     raw_input: body_text,
     translated_output: result.translation,
     metadata,
     guardrails_result: guardrailsResult,
     created_at: new Date(),
     status: 'processed'
   });

   // Store embedding
   await pinecone.upsert({
     id: result.id,
     values: result.embedding,
     metadata: {
       relationship_id,
       content: result.translation,
       topics: result.topics
     }
   });
   ```

9. **Return Response**
   ```json
   {
     "interaction_id": "int-uuid-123",
     "status": "processed",
     "created_at": "2024-11-12T10:30:00Z",
     "translated_preview": "Dear future you, I remember when you were born..."
   }
   ```

### **What You Return:**

```typescript
interface InteractionEventResponse {
  interaction_id: string;
  status: 'pending' | 'processed' | 'failed';
  created_at: string; // ISO 8601
  translated_preview?: string; // Optional preview of translation
  error?: string; // If status is 'failed'
}
```

### **Error Responses:**

```json
// 401 Unauthorized
{
  "error": "Authentication Error",
  "code": "UNAUTHORIZED",
  "message": "Invalid or expired access token"
}

// 403 Forbidden
{
  "error": "Authorization Error",
  "code": "FORBIDDEN",
  "message": "User does not have access to this relationship"
}

// 400 Bad Request
{
  "error": "Validation Error",
  "code": "INVALID_REQUEST",
  "message": "body_text is required"
}

// 451 Content Blocked
{
  "error": "Content Safety Error",
  "code": "CONTENT_BLOCKED",
  "message": "Content did not pass safety checks"
}
```

---

## 📖 2. GET /timeline

### **What We Send:**

```
GET /timeline?relationship_id=rel-abc123&cursor=page2&limit=20
Authorization: Bearer <access_token>
```

### **Query Parameters:**

- `relationship_id` (required) - Which relationship's timeline
- `cursor` (optional) - Pagination cursor
- `limit` (optional) - Results per page (default: 20)

### **What You Must Do:**

1. **Validate Auth**
   ```typescript
   const user = await validateAuth(accessToken);
   ```

2. **Resolve Viewer Role**
   ```typescript
   const viewer_role_profile_id = resolveRoleProfile(
     user.id,
     relationship_id
   );
   ```

3. **Check Access**
   ```typescript
   const hasAccess = await checkRelationshipAccess(
     user.id,
     relationship_id
   );
   if (!hasAccess) return 403;
   ```

4. **Fetch Messages**
   ```typescript
   const messages = await mongodb.interactions.find({
     relationship_id,
     // Only messages TO or FROM the viewer
     $or: [
       { to_role_profile_id: viewer_role_profile_id },
       { from_role_profile_id: viewer_role_profile_id }
     ]
   })
   .sort({ created_at: -1 })
   .limit(limit)
   .skip(cursor);
   ```

5. **Apply Age Gating**
   ```typescript
   const viewerAge = getAge(viewer_role_profile_id);
   const gatedMessages = messages.map(msg => ({
     ...msg,
     unlock_status: msg.unlock_date > new Date()
       ? 'locked'
       : msg.unlock_date <= new Date() && viewerAge >= msg.required_age
       ? 'unlocked'
       : 'locked',
     content: msg.unlock_status === 'unlocked'
       ? msg.translated_output
       : '[This message will unlock on ' + msg.unlock_date + ']'
   }));
   ```

6. **Return Translated View**
   ```typescript
   // CRITICAL: Return already-translated content
   // For messages TO viewer: return translation
   // For messages FROM viewer: return original or self-view translation
   ```

### **What You Return:**

```json
{
  "messages": [
    {
      "message_id": "msg-123",
      "content": "Dear future you, I remember when you were born...",
      "created_at": "2024-11-12T10:30:00Z",
      "from_role": "parent",
      "to_role": "child",
      "metadata": {
        "emotion": "love",
        "topics": ["birth", "family"],
        "media_urls": [
          "https://storage/.../photo1.jpg"
        ]
      },
      "unlock_status": "unlocked",
      "unlock_date": "2024-12-25T00:00:00Z"
    },
    {
      "message_id": "msg-124",
      "content": "[This message will unlock on December 25, 2025]",
      "created_at": "2024-11-11T08:00:00Z",
      "from_role": "parent",
      "to_role": "child",
      "unlock_status": "locked",
      "unlock_date": "2025-12-25T00:00:00Z"
    }
  ],
  "next_cursor": "page3",
  "has_more": true
}
```

---

## 🔍 3. GET /memories/similar

### **What We Send:**

```
GET /memories/similar?relationship_id=rel-abc&query_text=birthday&limit=10
Authorization: Bearer <access_token>
```

**OR**

```
GET /memories/similar?relationship_id=rel-abc&source_memory_id=msg-123&limit=10
Authorization: Bearer <access_token>
```

### **Query Parameters:**

- `relationship_id` (required)
- `query_text` (optional) - Text to search for
- `source_memory_id` (optional) - Find similar to this message
- `limit` (optional) - Max results (default: 10)

### **What You Must Do:**

1. **Validate Auth & Access**
   ```typescript
   const user = await validateAuth(accessToken);
   const hasAccess = await checkRelationshipAccess(user.id, relationship_id);
   ```

2. **Generate Query Embedding**
   ```typescript
   let queryEmbedding;
   
   if (query_text) {
     queryEmbedding = await embeddingModel.encode(query_text);
   } else if (source_memory_id) {
     const sourceMsg = await mongodb.interactions.findOne({
       interaction_id: source_memory_id
     });
     queryEmbedding = sourceMsg.embedding;
   }
   ```

3. **Search Pinecone**
   ```typescript
   const results = await pinecone.query({
     vector: queryEmbedding,
     filter: {
       relationship_id: relationship_id
     },
     topK: limit,
     includeMetadata: true
   });
   ```

4. **Fetch Full Messages**
   ```typescript
   const messageIds = results.matches.map(m => m.id);
   const messages = await mongodb.interactions.find({
     interaction_id: { $in: messageIds }
   });
   ```

5. **Apply Gating**
   ```typescript
   const viewerAge = getAge(viewer_role_profile_id);
   const gatedResults = messages.filter(msg =>
     msg.unlock_date <= new Date() && viewerAge >= msg.required_age
   );
   ```

### **What You Return:**

```json
{
  "matches": [
    {
      "memory_id": "msg-456",
      "content": "Your third birthday was magical. We had a superhero party...",
      "similarity_score": 0.89,
      "created_at": "2022-06-15T10:00:00Z",
      "metadata": {
        "topics": ["birthday", "celebration"],
        "emotions": ["joy", "love"]
      }
    },
    {
      "memory_id": "msg-789",
      "content": "I remember your first birthday. You were fascinated by the cake...",
      "similarity_score": 0.76,
      "created_at": "2020-06-15T14:30:00Z",
      "metadata": {
        "topics": ["birthday", "milestone"],
        "emotions": ["nostalgia", "love"]
      }
    }
  ],
  "total_count": 15
}
```

---

## 🔐 Authentication Flow

### **How We Get Tokens:**

```typescript
// User logs in
const { data: { session }, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123'
});

// We extract access_token
const accessToken = session.access_token;

// We initialize middleware
apiMiddleware.setAuth(accessToken);

// All subsequent requests include it
```

### **What You Need To Do:**

```typescript
// In every endpoint:
const accessToken = request.headers.get('Authorization')?.split(' ')[1];

const { data: { user }, error } = await supabase.auth.getUser(accessToken);

if (!user || error) {
  return new Response('Unauthorized', { status: 401 });
}

// Now you have:
const person_id = user.id;
```

---

## 🚦 Example Request/Response Flows

### **Flow 1: Child Writes Letter to Future Self**

**Frontend:**
```typescript
const response = await apiMiddleware.submitInteraction({
  relationship_id: 'rel-parent-child-123',
  to_role_profile_id: 'role-future-child-456',
  body_text: 'Dear future me, I hope you remember this day. I learned to ride my bike!',
  metadata: {
    event_type: 'letter_to_future_self',
    topic_tags: ['memory', 'achievement'],
    must_preserve_points: ['learned to ride my bike']
  }
});
```

**Backend Processing:**
```typescript
// 1. Auth validation
const user = await getUser(token); // child-123

// 2. Resolve role
const from_role = resolveRole(user.id, relationship_id); // 'child-present'

// 3. Determine direction
const direction = 'SELF'; // Special case: self-to-future-self

// 4. Select translator
const translator = 'identity'; // No translation needed for self

// 5. Apply guardrails
const safety = await guardrails.check(body_text, child_age=10);

// 6. Store
await saveInteraction({
  from: 'role-child-456',
  to: 'role-future-child-456',
  content: body_text,
  unlock_date: '2025-06-15' // 1 year later
});

// 7. Schedule delivery
await scheduleDelivery({
  interaction_id,
  deliver_at: '2025-06-15T00:00:00Z'
});
```

**Backend Response:**
```json
{
  "interaction_id": "int-abc123",
  "status": "processed",
  "created_at": "2024-11-12T10:30:00Z",
  "translated_preview": "Your letter has been saved and will be delivered on June 15, 2025"
}
```

---

### **Flow 2: Parent Sends Message to Child**

**Frontend:**
```typescript
const response = await apiMiddleware.submitInteraction({
  relationship_id: 'rel-parent-child-123',
  to_role_profile_id: 'role-child-456',
  body_text: 'I am so proud of you for trying your best in school. Remember, effort matters more than perfection.',
  metadata: {
    event_type: 'encouragement',
    topic_tags: ['school', 'support']
  }
});
```

**Backend Processing:**
```typescript
// 1. Resolve: parent → child
const direction = 'A_TO_B';

// 2. Domain: family
const domain = 'family';

// 3. Select translator
const translator = 'parent_to_child_encouraging_v2';

// 4. LangGraph translation
const translation = await langGraph.process({
  translator: 'parent_to_child_encouraging_v2',
  input: body_text,
  context: {
    child_age: 10,
    emotional_tone: 'supportive'
  }
});
// Result: "Hey! Your parent wants you to know that they're super proud
//          of how hard you're trying in school. They think you're doing
//          an awesome job, and they want to remind you that trying your
//          best is what really matters, not being perfect every time!"

// 5. Store both versions
await saveInteraction({
  raw_input: body_text,
  translated_output: translation,
  direction: 'A_TO_B'
});
```

**Backend Response:**
```json
{
  "interaction_id": "int-xyz789",
  "status": "processed",
  "created_at": "2024-11-12T11:00:00Z",
  "translated_preview": "Hey! Your parent wants you to know..."
}
```

---

### **Flow 3: Child Views Timeline**

**Frontend:**
```typescript
const timeline = await apiMiddleware.fetchTimeline({
  relationship_id: 'rel-parent-child-123',
  limit: 20
});
```

**Backend Processing:**
```typescript
// 1. Viewer is child (from auth)
const viewer_role = 'child';
const viewer_age = 10;

// 2. Fetch messages
const messages = await getMessages(relationship_id, viewer_role);

// 3. Apply age gating
const gated = messages.map(msg => {
  if (msg.unlock_date > now()) {
    return {
      ...msg,
      content: `[Unlocks on ${msg.unlock_date}]`,
      unlock_status: 'locked'
    };
  }
  
  if (viewer_age < msg.required_age) {
    return {
      ...msg,
      content: `[Available when you're ${msg.required_age}]`,
      unlock_status: 'locked'
    };
  }
  
  return {
    ...msg,
    content: msg.translated_output, // Already translated for child
    unlock_status: 'unlocked'
  };
});

// 4. Return view-appropriate content
```

**Backend Response:**
```json
{
  "messages": [
    {
      "message_id": "msg-1",
      "content": "Hey! Your parent wants you to know...",
      "from_role": "parent",
      "to_role": "child",
      "unlock_status": "unlocked"
    },
    {
      "message_id": "msg-2",
      "content": "[This message will unlock on your 13th birthday]",
      "from_role": "parent",
      "to_role": "child",
      "unlock_status": "locked",
      "unlock_date": "2027-06-15T00:00:00Z"
    }
  ],
  "has_more": false
}
```

---

## 📊 Data Storage Schema (Suggested)

### **MongoDB - Interactions Collection:**

```typescript
{
  _id: ObjectId,
  interaction_id: "uuid",
  
  // Identity
  relationship_id: "rel-uuid",
  from_role_profile_id: "role-uuid",
  to_role_profile_id: "role-uuid",
  
  // Backend decisions
  direction: "A_TO_B" | "B_TO_A" | "SELF",
  domain: "family" | "education" | ...,
  translator_used: "parent_child_v2",
  
  // Content
  raw_input: "Original user text",
  translated_output: "Translated for recipient",
  
  // Metadata
  metadata: {
    event_type: "memory",
    topic_tags: ["birthday"],
    must_preserve_points: ["..."],
    media_ids: ["..."]
  },
  
  // Safety
  guardrails_result: {
    approved: true,
    safety_score: 0.98,
    flags: []
  },
  
  // Gating
  unlock_date: ISODate("2025-12-25"),
  required_age: 13,
  
  // Embeddings (reference)
  pinecone_id: "same as interaction_id",
  
  // Audit
  created_at: ISODate,
  updated_at: ISODate,
  status: "processed" | "pending" | "failed"
}
```

### **Pinecone - Vector Storage:**

```typescript
{
  id: "interaction_id",
  values: [0.123, -0.456, ...], // 1536-dim embedding
  metadata: {
    relationship_id: "rel-uuid",
    content_preview: "First 500 chars",
    topics: ["birthday", "memory"],
    emotions: ["joy", "love"],
    created_at: "2024-11-12T10:30:00Z"
  }
}
```

---

## ⚠️ Critical Requirements

### **DO:**
- ✅ Validate every auth token
- ✅ Resolve person → role_profile_id
- ✅ Determine direction from relationship config
- ✅ Infer domain from context
- ✅ Select translator based on rules
- ✅ Run guardrails on all content
- ✅ Apply age gating before returning
- ✅ Store both raw input and translation
- ✅ Return role-appropriate views
- ✅ Log all decisions for audit

### **DON'T:**
- ❌ Trust frontend-provided direction
- ❌ Trust frontend-provided domain
- ❌ Trust frontend-provided role IDs without validation
- ❌ Skip safety checks
- ❌ Return unfiltered content to children
- ❌ Expose internal engine state
- ❌ Return raw input to non-authors

---

## 🧪 Testing Checklist

### **For Each Endpoint:**

- [ ] Rejects requests without auth token
- [ ] Rejects invalid auth tokens
- [ ] Rejects requests from non-members
- [ ] Validates all required fields
- [ ] Determines direction correctly
- [ ] Selects appropriate translator
- [ ] Runs guardrails checks
- [ ] Applies age gating
- [ ] Stores complete audit trail
- [ ] Returns correct view for role

---

## 🚀 Deployment Notes

### **Environment Variables:**

```bash
# Supabase
SUPABASE_URL=your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# MongoDB
MONGODB_URI=mongodb+srv://...

# Pinecone
PINECONE_API_KEY=...
PINECONE_ENVIRONMENT=...
PINECONE_INDEX_NAME=timeless-love-memories

# LLM Provider (OpenAI, Anthropic, etc.)
OPENAI_API_KEY=...

# Your engine config
LANGGRAPH_CONFIG_PATH=./config/langgraph.yaml
```

---

## 📞 Contact

If you have questions about the frontend implementation or API contracts:

- **Frontend Lead:** See `/lib/api/middleware.ts`
- **Documentation:** See `/integration/BACKEND_INTEGRATION_COMPLIANCE.md`
- **Example Usage:** See `/components/children/LetterToFutureSelf.tsx`

---

## ✅ Summary

**Frontend Status:** ✅ **READY FOR INTEGRATION**

**What You Need to Build:**
1. POST /interactions - Process and store interactions
2. GET /timeline - Return role-appropriate timeline
3. GET /memories/similar - Semantic search

**What We Guarantee:**
- Clean, minimal requests
- No forbidden fields
- Raw user input only
- Proper authentication
- Exact rendering of responses

**What We Need:**
- Backend determinations (direction, domain, translator)
- Guardrails enforcement
- Age gating
- Proper translations
- Scheduled delivery

Let's build something amazing! 🚀✨

---

**Guide Version:** 1.0  
**Last Updated:** November 12, 2024  
**Status:** ✅ **READY FOR BACKEND TEAM**
