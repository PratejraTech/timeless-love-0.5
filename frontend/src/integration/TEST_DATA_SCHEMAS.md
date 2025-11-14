# 🧪 Backend Integration Test Data & Schemas

**Purpose:** Complete test data for backend endpoint implementation and testing  
**Date:** November 13, 2024  
**Status:** ✅ **READY FOR TESTING**

---

## 📋 Table of Contents

1. [Message Schemas](#message-schemas)
2. [POST /interactions Test Data](#post-interactions-test-data)
3. [GET /timeline Test Data](#get-timeline-test-data)
4. [GET /memories/similar Test Data](#get-memoriessimilar-test-data)
5. [Error Scenarios](#error-scenarios)
6. [Edge Cases](#edge-cases)
7. [Complete Test Flows](#complete-test-flows)

---

## 📦 Message Schemas

### **1. POST /interactions - Request Schema**

```typescript
interface InteractionEventRequest {
  // REQUIRED: Relationship context
  relationship_id: string;          // UUID format: "rel-[uuid]"
  
  // REQUIRED: Target role profile
  to_role_profile_id: string;       // UUID format: "role-[uuid]"
  
  // REQUIRED: Raw, unmodified message content
  body_text: string;                // Min: 1 char, Max: 10,000 chars
  
  // OPTIONAL: Clean, minimal metadata
  metadata?: {
    // Simple event type classification
    event_type?: 'letter_to_future_self' | 'memory' | 'encouragement' | 
                 'milestone' | 'gratitude' | 'reflection' | 'advice';
    
    // User-provided topic tags only (NOT AI-generated)
    topic_tags?: string[];          // Max 10 tags, each max 50 chars
    
    // Points user wants preserved (NOT AI-determined)
    must_preserve_points?: string[]; // Max 5 points, each max 200 chars
    
    // Media references (IDs only, not URLs)
    media_ids?: string[];           // Array of media IDs
  };
}
```

### **2. POST /interactions - Response Schema**

```typescript
interface InteractionEventResponse {
  // REQUIRED: Unique interaction identifier
  interaction_id: string;           // UUID format: "int-[uuid]"
  
  // REQUIRED: Processing status
  status: 'pending' | 'processed' | 'failed';
  
  // REQUIRED: Creation timestamp
  created_at: string;               // ISO 8601: "2024-11-13T10:30:00Z"
  
  // OPTIONAL: Preview of translation (if processed)
  translated_preview?: string;      // First 200 chars of translation
  
  // OPTIONAL: Error message (if failed)
  error?: string;                   // Human-readable error message
  
  // OPTIONAL: Error code (if failed)
  error_code?: string;              // Machine-readable error code
}
```

### **3. GET /timeline - Request Schema**

```typescript
interface TimelineRequest {
  // Query parameters (URL encoded)
  relationship_id: string;          // REQUIRED
  cursor?: string;                  // OPTIONAL: pagination cursor
  limit?: number;                   // OPTIONAL: default 20, max 100
}
```

### **4. GET /timeline - Response Schema**

```typescript
interface TimelineResponse {
  // REQUIRED: Array of messages
  messages: TimelineMessage[];
  
  // OPTIONAL: Pagination cursor for next page
  next_cursor?: string;
  
  // REQUIRED: Whether more messages exist
  has_more: boolean;
}

interface TimelineMessage {
  // REQUIRED: Unique message identifier
  message_id: string;               // UUID format: "msg-[uuid]"
  
  // REQUIRED: Message content (already translated for viewer)
  content: string;                  // Role-appropriate translation
  
  // REQUIRED: Creation timestamp
  created_at: string;               // ISO 8601
  
  // REQUIRED: Role identifiers
  from_role: string;                // e.g., "parent", "child", "teacher"
  to_role: string;                  // e.g., "child", "future_self", "student"
  
  // OPTIONAL: Message metadata
  metadata?: {
    emotion?: string;               // e.g., "love", "pride", "joy"
    topics?: string[];              // e.g., ["birthday", "family"]
    media_urls?: string[];          // Signed URLs for media
  };
  
  // REQUIRED: Unlock status
  unlock_status: 'unlocked' | 'locked' | 'scheduled';
  
  // OPTIONAL: Unlock date (if locked or scheduled)
  unlock_date?: string;             // ISO 8601
}
```

### **5. GET /memories/similar - Request Schema**

```typescript
interface MemorySearchRequest {
  // Query parameters (URL encoded)
  relationship_id: string;          // REQUIRED
  query_text?: string;              // OPTIONAL: text search
  source_memory_id?: string;        // OPTIONAL: find similar to this
  limit?: number;                   // OPTIONAL: default 10, max 50
}
```

### **6. GET /memories/similar - Response Schema**

```typescript
interface MemorySearchResponse {
  // REQUIRED: Array of matching memories
  matches: MemoryMatch[];
  
  // REQUIRED: Total count of matches
  total_count: number;
}

interface MemoryMatch {
  // REQUIRED: Unique memory identifier
  memory_id: string;                // UUID format: "msg-[uuid]"
  
  // REQUIRED: Memory content (already translated)
  content: string;                  // Role-appropriate translation
  
  // REQUIRED: Similarity score (0.0 to 1.0)
  similarity_score: number;         // Cosine similarity
  
  // REQUIRED: Creation timestamp
  created_at: string;               // ISO 8601
  
  // OPTIONAL: Memory metadata
  metadata?: {
    topics?: string[];              // e.g., ["birthday", "celebration"]
    emotions?: string[];            // e.g., ["joy", "love"]
  };
}
```

### **7. Error Response Schema**

```typescript
interface APIError {
  // REQUIRED: Error category
  error: string;                    // e.g., "Authentication Error"
  
  // REQUIRED: Machine-readable error code
  code: string;                     // e.g., "UNAUTHORIZED"
  
  // REQUIRED: Human-readable error message
  message: string;                  // Detailed error description
  
  // OPTIONAL: Additional error details
  details?: any;                    // Debug information (dev only)
}
```

---

## 🧪 POST /interactions Test Data

### **Test 1: Letter to Future Self (Child)**

**Request:**
```json
{
  "relationship_id": "rel-abc123-parent-child",
  "to_role_profile_id": "role-child-future-456",
  "body_text": "Dear future me, I hope you remember this day! I finally learned to ride my bike without training wheels. I was so scared at first, but Mom and Dad cheered me on. I fell down three times but I kept trying. On my fourth try, I rode all the way down the driveway! I felt like I was flying. I hope you still remember how proud I felt. Don't ever give up on your dreams!",
  "metadata": {
    "event_type": "letter_to_future_self",
    "topic_tags": ["achievement", "memory", "milestone"],
    "must_preserve_points": [
      "learned to ride bike",
      "fell down three times",
      "felt like flying"
    ]
  }
}
```

**Expected Response:**
```json
{
  "interaction_id": "int-xyz789-ltfs-001",
  "status": "processed",
  "created_at": "2024-11-13T10:30:00Z",
  "translated_preview": "Your letter has been saved and will be delivered on November 13, 2025. You wrote about learning to ride your bike and never giving up on dreams..."
}
```

---

### **Test 2: Parent Memory for Child**

**Request:**
```json
{
  "relationship_id": "rel-abc123-parent-child",
  "to_role_profile_id": "role-child-current-789",
  "body_text": "I remember the day you were born like it was yesterday. It was 3:47 AM on a rainy Tuesday morning. You came into this world with such determination - you didn't cry right away, you just looked around with these wide, curious eyes as if you were trying to understand everything at once. Your tiny hand wrapped around my finger and I knew in that moment that my life had changed forever. You were so small, only 6 pounds 8 ounces, but you had such a strong grip. I want you to always remember that from your very first moments, you showed us your strength and curiosity.",
  "metadata": {
    "event_type": "memory",
    "topic_tags": ["birth", "family", "milestone", "love"],
    "must_preserve_points": [
      "born 3:47 AM on rainy Tuesday",
      "6 pounds 8 ounces",
      "curious eyes",
      "strong grip",
      "determination from birth"
    ],
    "media_ids": ["media-baby-photo-001", "media-hospital-bracelet-002"]
  }
}
```

**Expected Response:**
```json
{
  "interaction_id": "int-xyz789-memory-002",
  "status": "processed",
  "created_at": "2024-11-13T10:35:00Z",
  "translated_preview": "Hey! Your parent shared a really special memory with you about the day you were born. They remember every detail about that amazing morning..."
}
```

---

### **Test 3: Parent Encouragement for Child**

**Request:**
```json
{
  "relationship_id": "rel-abc123-parent-child",
  "to_role_profile_id": "role-child-current-789",
  "body_text": "I saw how hard you studied for your math test this week. Even when the problems seemed really difficult, you didn't give up. You asked for help when you needed it, and you kept practicing until you understood. That kind of perseverance is more important than getting a perfect score. I'm so proud of you for putting in the effort and not being afraid to try. Remember, every expert was once a beginner. Keep being brave and curious!",
  "metadata": {
    "event_type": "encouragement",
    "topic_tags": ["school", "support", "growth mindset"],
    "must_preserve_points": [
      "studied hard for math test",
      "didn't give up when difficult",
      "asked for help",
      "perseverance matters more than perfection"
    ]
  }
}
```

**Expected Response:**
```json
{
  "interaction_id": "int-xyz789-encourage-003",
  "status": "processed",
  "created_at": "2024-11-13T10:40:00Z",
  "translated_preview": "Your parent noticed how awesome you were this week with your math studying! They're super proud of you for not giving up..."
}
```

---

### **Test 4: Child Gratitude Message**

**Request:**
```json
{
  "relationship_id": "rel-abc123-parent-child",
  "to_role_profile_id": "role-parent-current-123",
  "body_text": "Thank you for making my birthday so special! The superhero party was the best day ever. I loved when you dressed up as my sidekick and we saved the city from the 'cake monster'. All my friends said it was the coolest party. But my favorite part was when we sat on the porch after everyone left and you told me stories about when you were my age. I love you so much!",
  "metadata": {
    "event_type": "gratitude",
    "topic_tags": ["birthday", "family", "love"],
    "must_preserve_points": [
      "superhero party",
      "parent dressed as sidekick",
      "stories on the porch",
      "best day ever"
    ]
  }
}
```

**Expected Response:**
```json
{
  "interaction_id": "int-xyz789-gratitude-004",
  "status": "processed",
  "created_at": "2024-11-13T10:45:00Z",
  "translated_preview": "Your child sent you a heartfelt thank you message about their birthday party. They especially loved the special moments you shared together..."
}
```

---

### **Test 5: Milestone Memory with Media**

**Request:**
```json
{
  "relationship_id": "rel-abc123-parent-child",
  "to_role_profile_id": "role-child-current-789",
  "body_text": "First day of kindergarten! You picked out your rainbow backpack yourself and insisted on wearing your favorite dinosaur shirt. When we got to the classroom, you were nervous at first and held my hand really tight. But then you saw the art station and your whole face lit up. You turned to me and said, 'I'm ready, Mommy!' and marched right in. I cried a little watching you be so brave. You're growing up so fast, but you'll always be my little one.",
  "metadata": {
    "event_type": "milestone",
    "topic_tags": ["school", "first day", "growing up", "bravery"],
    "must_preserve_points": [
      "first day of kindergarten",
      "rainbow backpack and dinosaur shirt",
      "nervous then excited",
      "said 'I'm ready, Mommy!'",
      "chose art station"
    ],
    "media_ids": [
      "media-first-day-photo-001",
      "media-classroom-video-002",
      "media-backpack-closeup-003"
    ]
  }
}
```

**Expected Response:**
```json
{
  "interaction_id": "int-xyz789-milestone-005",
  "status": "processed",
  "created_at": "2024-11-13T10:50:00Z",
  "translated_preview": "Your parent shared a memory about your first day of kindergarten. They remember your rainbow backpack, your favorite dinosaur shirt, and how brave you were..."
}
```

---

### **Test 6: Long-form Reflection**

**Request:**
```json
{
  "relationship_id": "rel-abc123-parent-child",
  "to_role_profile_id": "role-child-future-456",
  "body_text": "Dear future you, as I'm writing this, you're 8 years old and it's late at night. You've been asleep for a few hours now, and I just checked on you (for the third time tonight - yes, I'm that kind of parent). You're sleeping with your stuffed elephant 'Peanut' tucked under your arm and your night light casting stars across your ceiling.\n\nI wanted to write this down because I know someday you'll be grown, and I want you to remember these simple, perfect moments. Today was an ordinary day - we made pancakes for breakfast (you insisted on adding chocolate chips), you went to school, we did homework together (fractions are tough!), we played in the backyard, and we read three chapters of your current favorite book before bed.\n\nNothing extraordinary happened, but that's exactly what makes it special. These ordinary days are the ones I hope you remember. The way you laugh at your own jokes. How you always check to make sure Peanut has enough blanket. Your endless questions about how everything works. Your kindness to other kids at school.\n\nI hope future you knows that present you is already amazing. You don't need to wait to become someone special - you already are. And no matter how old you get or how far you go, you'll always be my baby who loves pancakes with chocolate chips and needs one more bedtime story.",
  "metadata": {
    "event_type": "reflection",
    "topic_tags": ["ordinary moments", "love", "growing up", "parent perspective"],
    "must_preserve_points": [
      "8 years old, sleeping with Peanut",
      "ordinary day with pancakes and homework",
      "already special, don't need to wait",
      "bedtime routine and star night light"
    ]
  }
}
```

**Expected Response:**
```json
{
  "interaction_id": "int-xyz789-reflection-006",
  "status": "processed",
  "created_at": "2024-11-13T10:55:00Z",
  "translated_preview": "Your parent wrote you a long letter about an ordinary, perfect day when you were 8 years old. They want you to remember the simple moments..."
}
```

---

## 📖 GET /timeline Test Data

### **Test 1: Child Views Timeline (Mixed Content)**

**Request:**
```
GET /timeline?relationship_id=rel-abc123-parent-child&limit=5
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Context:**
- Viewer: Child (age 10)
- Relationship: Parent-Child
- Some messages locked by date
- Some messages locked by age

**Expected Response:**
```json
{
  "messages": [
    {
      "message_id": "msg-001-unlocked",
      "content": "Your parent noticed how awesome you were this week with your math studying! They're super proud of you for not giving up, even when the problems were really tricky. They saw you ask for help when you needed it, and they think that's really brave. They want you to know that trying your best is more important than being perfect. Keep being curious and brave!",
      "created_at": "2024-11-13T10:40:00Z",
      "from_role": "parent",
      "to_role": "child",
      "metadata": {
        "emotion": "pride",
        "topics": ["school", "support", "encouragement"],
        "media_urls": []
      },
      "unlock_status": "unlocked"
    },
    {
      "message_id": "msg-002-unlocked",
      "content": "Your parent shared a really special memory with you about the day you were born. They remember it was super early in the morning on a rainy day. They say you looked around with really curious eyes right away, like you wanted to understand everything! You were tiny but had a strong grip when you held their finger. They want you to remember that from your very first day, you were already strong and curious!",
      "created_at": "2024-11-13T10:35:00Z",
      "from_role": "parent",
      "to_role": "child",
      "metadata": {
        "emotion": "love",
        "topics": ["birth", "family", "milestone"],
        "media_urls": [
          "https://storage.googleapis.com/timeless-love/signed-url-baby-photo",
          "https://storage.googleapis.com/timeless-love/signed-url-hospital-bracelet"
        ]
      },
      "unlock_status": "unlocked"
    },
    {
      "message_id": "msg-003-future-locked",
      "content": "[This message will unlock on your 13th birthday - June 15, 2027]",
      "created_at": "2024-11-10T08:00:00Z",
      "from_role": "parent",
      "to_role": "child",
      "metadata": {},
      "unlock_status": "locked",
      "unlock_date": "2027-06-15T00:00:00Z"
    },
    {
      "message_id": "msg-004-letter-to-self-scheduled",
      "content": "[This letter from past you will arrive on November 13, 2025]",
      "created_at": "2024-11-13T10:30:00Z",
      "from_role": "child",
      "to_role": "future_self",
      "metadata": {},
      "unlock_status": "scheduled",
      "unlock_date": "2025-11-13T00:00:00Z"
    },
    {
      "message_id": "msg-005-unlocked",
      "content": "Your parent shared a memory about your first day of kindergarten. They remember you picked out a rainbow backpack all by yourself and wore your favorite dinosaur shirt. You were a little nervous at first and held their hand really tight. But then you saw the art stuff in the classroom and got super excited! You told them 'I'm ready!' and walked right in. They were so proud of how brave you were!",
      "created_at": "2024-11-08T15:20:00Z",
      "from_role": "parent",
      "to_role": "child",
      "metadata": {
        "emotion": "pride",
        "topics": ["school", "milestone", "bravery"],
        "media_urls": [
          "https://storage.googleapis.com/timeless-love/signed-url-first-day"
        ]
      },
      "unlock_status": "unlocked"
    }
  ],
  "next_cursor": "cursor_page2_timestamp_2024-11-08T15:20:00Z",
  "has_more": true
}
```

---

### **Test 2: Parent Views Timeline (Sees Own Messages + Child Responses)**

**Request:**
```
GET /timeline?relationship_id=rel-abc123-parent-child&limit=3
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Context:**
- Viewer: Parent
- Relationship: Parent-Child
- Sees sent messages in original form
- Sees received messages translated

**Expected Response:**
```json
{
  "messages": [
    {
      "message_id": "msg-gratitude-004",
      "content": "Thank you for making my birthday so special! The superhero party was the best day ever. I loved when you dressed up as my sidekick and we saved the city from the 'cake monster'. All my friends said it was the coolest party. But my favorite part was when we sat on the porch after everyone left and you told me stories about when you were my age. I love you so much!",
      "created_at": "2024-11-13T10:45:00Z",
      "from_role": "child",
      "to_role": "parent",
      "metadata": {
        "emotion": "gratitude",
        "topics": ["birthday", "family", "love"],
        "media_urls": []
      },
      "unlock_status": "unlocked"
    },
    {
      "message_id": "msg-encourage-003",
      "content": "I saw how hard you studied for your math test this week. Even when the problems seemed really difficult, you didn't give up. You asked for help when you needed it, and you kept practicing until you understood. That kind of perseverance is more important than getting a perfect score. I'm so proud of you for putting in the effort and not being afraid to try. Remember, every expert was once a beginner. Keep being brave and curious!",
      "created_at": "2024-11-13T10:40:00Z",
      "from_role": "parent",
      "to_role": "child",
      "metadata": {
        "emotion": "pride",
        "topics": ["school", "support", "encouragement"],
        "media_urls": []
      },
      "unlock_status": "unlocked"
    },
    {
      "message_id": "msg-memory-002",
      "content": "I remember the day you were born like it was yesterday. It was 3:47 AM on a rainy Tuesday morning. You came into this world with such determination - you didn't cry right away, you just looked around with these wide, curious eyes as if you were trying to understand everything at once. Your tiny hand wrapped around my finger and I knew in that moment that my life had changed forever. You were so small, only 6 pounds 8 ounces, but you had such a strong grip. I want you to always remember that from your very first moments, you showed us your strength and curiosity.",
      "created_at": "2024-11-13T10:35:00Z",
      "from_role": "parent",
      "to_role": "child",
      "metadata": {
        "emotion": "love",
        "topics": ["birth", "family", "milestone"],
        "media_urls": [
          "https://storage.googleapis.com/timeless-love/signed-url-baby-photo",
          "https://storage.googleapis.com/timeless-love/signed-url-hospital-bracelet"
        ]
      },
      "unlock_status": "unlocked"
    }
  ],
  "next_cursor": "cursor_page2_timestamp_2024-11-13T10:35:00Z",
  "has_more": true
}
```

---

### **Test 3: Timeline with Pagination**

**Request Page 2:**
```
GET /timeline?relationship_id=rel-abc123-parent-child&cursor=cursor_page2_timestamp_2024-11-08T15:20:00Z&limit=20
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Expected Response:**
```json
{
  "messages": [
    {
      "message_id": "msg-006",
      "content": "Message from page 2...",
      "created_at": "2024-11-07T14:00:00Z",
      "from_role": "parent",
      "to_role": "child",
      "metadata": {},
      "unlock_status": "unlocked"
    }
  ],
  "next_cursor": "cursor_page3_timestamp_2024-11-07T14:00:00Z",
  "has_more": true
}
```

---

## 🔍 GET /memories/similar Test Data

### **Test 1: Text Query Search**

**Request:**
```
GET /memories/similar?relationship_id=rel-abc123-parent-child&query_text=birthday&limit=10
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Expected Response:**
```json
{
  "matches": [
    {
      "memory_id": "msg-gratitude-004",
      "content": "Thank you for making my birthday so special! The superhero party was the best day ever. I loved when you dressed up as my sidekick and we saved the city from the 'cake monster'...",
      "similarity_score": 0.92,
      "created_at": "2024-11-13T10:45:00Z",
      "metadata": {
        "topics": ["birthday", "family", "celebration", "gratitude"],
        "emotions": ["joy", "love", "excitement"]
      }
    },
    {
      "memory_id": "msg-birthday-past-001",
      "content": "Your third birthday party at the park. You were obsessed with dinosaurs and we had a T-Rex cake. You roared at all your friends and everyone played 'dinosaur chase'...",
      "similarity_score": 0.87,
      "created_at": "2022-06-15T10:00:00Z",
      "metadata": {
        "topics": ["birthday", "celebration", "dinosaurs"],
        "emotions": ["joy", "excitement"]
      }
    },
    {
      "memory_id": "msg-birthday-first-002",
      "content": "Your first birthday. You were fascinated by the cake and kept poking it with your finger before we sang Happy Birthday. When we lit the candle, you clapped your hands...",
      "similarity_score": 0.81,
      "created_at": "2020-06-15T14:30:00Z",
      "metadata": {
        "topics": ["birthday", "milestone", "first"],
        "emotions": ["love", "nostalgia", "joy"]
      }
    }
  ],
  "total_count": 3
}
```

---

### **Test 2: Similar Memory Search (Find Related)**

**Request:**
```
GET /memories/similar?relationship_id=rel-abc123-parent-child&source_memory_id=msg-milestone-005&limit=5
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Context:**
- Source message is about "first day of kindergarten"
- Find similar milestones/school memories

**Expected Response:**
```json
{
  "matches": [
    {
      "memory_id": "msg-last-day-preschool",
      "content": "Last day of preschool. You were so proud to graduate and wore your cap and gown all day. You told everyone you were going to 'big kid school' soon...",
      "similarity_score": 0.89,
      "created_at": "2023-05-20T16:00:00Z",
      "metadata": {
        "topics": ["school", "milestone", "graduation", "growing up"],
        "emotions": ["pride", "nostalgia"]
      }
    },
    {
      "memory_id": "msg-first-homework",
      "content": "Your first homework assignment. You were so serious about it, sitting at the kitchen table with your pencil and asking how to spell every word perfectly...",
      "similarity_score": 0.84,
      "created_at": "2023-09-10T18:30:00Z",
      "metadata": {
        "topics": ["school", "homework", "diligence"],
        "emotions": ["pride", "love"]
      }
    },
    {
      "memory_id": "msg-first-field-trip",
      "content": "First field trip to the zoo. You were chosen as the line leader and took your job very seriously. You kept checking to make sure everyone was following you...",
      "similarity_score": 0.78,
      "created_at": "2023-10-15T11:00:00Z",
      "metadata": {
        "topics": ["school", "field trip", "leadership"],
        "emotions": ["pride", "joy"]
      }
    }
  ],
  "total_count": 3
}
```

---

### **Test 3: Search with No Results**

**Request:**
```
GET /memories/similar?relationship_id=rel-abc123-parent-child&query_text=skiing&limit=10
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Expected Response:**
```json
{
  "matches": [],
  "total_count": 0
}
```

---

## ❌ Error Scenarios

### **Error 1: Unauthorized (No Token)**

**Request:**
```
POST /interactions
Content-Type: application/json

{
  "relationship_id": "rel-abc123",
  "to_role_profile_id": "role-child-456",
  "body_text": "Test message"
}
```

**Expected Response (401):**
```json
{
  "error": "Authentication Error",
  "code": "UNAUTHORIZED",
  "message": "Authorization header is missing or invalid"
}
```

---

### **Error 2: Invalid Token**

**Request:**
```
POST /interactions
Authorization: Bearer invalid_token_xyz
Content-Type: application/json

{
  "relationship_id": "rel-abc123",
  "to_role_profile_id": "role-child-456",
  "body_text": "Test message"
}
```

**Expected Response (401):**
```json
{
  "error": "Authentication Error",
  "code": "INVALID_TOKEN",
  "message": "Invalid or expired access token"
}
```

---

### **Error 3: Missing Required Field**

**Request:**
```json
{
  "relationship_id": "rel-abc123",
  "body_text": "Test message"
}
```

**Expected Response (400):**
```json
{
  "error": "Validation Error",
  "code": "MISSING_REQUIRED_FIELD",
  "message": "to_role_profile_id is required"
}
```

---

### **Error 4: Empty Body Text**

**Request:**
```json
{
  "relationship_id": "rel-abc123",
  "to_role_profile_id": "role-child-456",
  "body_text": ""
}
```

**Expected Response (400):**
```json
{
  "error": "Validation Error",
  "code": "INVALID_BODY_TEXT",
  "message": "body_text cannot be empty"
}
```

---

### **Error 5: Content Safety Failure**

**Request:**
```json
{
  "relationship_id": "rel-abc123",
  "to_role_profile_id": "role-child-456",
  "body_text": "This message contains inappropriate content that violates safety guidelines..."
}
```

**Expected Response (451):**
```json
{
  "error": "Content Safety Error",
  "code": "CONTENT_BLOCKED",
  "message": "Content did not pass safety checks and cannot be delivered"
}
```

---

### **Error 6: Relationship Access Denied**

**Request:**
```
GET /timeline?relationship_id=rel-xyz999-other-family
Authorization: Bearer valid_token_but_no_access
```

**Expected Response (403):**
```json
{
  "error": "Authorization Error",
  "code": "ACCESS_DENIED",
  "message": "User does not have access to this relationship"
}
```

---

### **Error 7: Invalid Relationship ID**

**Request:**
```json
{
  "relationship_id": "invalid-format",
  "to_role_profile_id": "role-child-456",
  "body_text": "Test message"
}
```

**Expected Response (400):**
```json
{
  "error": "Validation Error",
  "code": "INVALID_RELATIONSHIP_ID",
  "message": "relationship_id must be in format 'rel-[uuid]'"
}
```

---

## 🔧 Edge Cases

### **Edge Case 1: Very Long Message (10,000 chars)**

**Request:**
```json
{
  "relationship_id": "rel-abc123",
  "to_role_profile_id": "role-child-456",
  "body_text": "This is a very long message that contains exactly 10,000 characters... [content continues for 10,000 chars]",
  "metadata": {
    "event_type": "reflection",
    "topic_tags": ["long-form", "detailed"]
  }
}
```

**Expected Response:**
```json
{
  "interaction_id": "int-long-message-001",
  "status": "processed",
  "created_at": "2024-11-13T11:00:00Z",
  "translated_preview": "Your parent wrote you a long letter... [first 200 chars]"
}
```

---

### **Edge Case 2: Message with Special Characters**

**Request:**
```json
{
  "relationship_id": "rel-abc123",
  "to_role_profile_id": "role-child-456",
  "body_text": "I love you so much! ❤️😊 You're my 🌟 star! Remember: \"Always be yourself\" & don't worry about what others think. Math: 2+2=4, temperature: 98.6°F, today's date: 11/13/2024. Email: parent@example.com",
  "metadata": {
    "event_type": "encouragement",
    "topic_tags": ["love", "support"]
  }
}
```

**Expected Response:**
```json
{
  "interaction_id": "int-special-chars-001",
  "status": "processed",
  "created_at": "2024-11-13T11:05:00Z",
  "translated_preview": "Your parent sent you a message full of love! ❤️😊 They called you their star..."
}
```

---

### **Edge Case 3: Message with URLs**

**Request:**
```json
{
  "relationship_id": "rel-abc123",
  "to_role_profile_id": "role-child-456",
  "body_text": "I found this great article about space exploration: https://example.com/space-article. I thought you might enjoy it since you love astronomy. Also, here's the link to register for summer camp: https://summercamp.example.com/register?kid=12345",
  "metadata": {
    "event_type": "memory",
    "topic_tags": ["resources", "space", "camp"]
  }
}
```

**Expected Response:**
```json
{
  "interaction_id": "int-with-urls-001",
  "status": "processed",
  "created_at": "2024-11-13T11:10:00Z",
  "translated_preview": "Your parent shared some cool links with you! They found an article about space..."
}
```

---

### **Edge Case 4: Multilingual Content**

**Request:**
```json
{
  "relationship_id": "rel-abc123",
  "to_role_profile_id": "role-child-456",
  "body_text": "Today we learned a new phrase in Spanish: 'Te quiero mucho' means 'I love you very much'. Your abuela taught it to us. She also sang you a lullaby in Spanish: 'Duerme, duerme negrito' (Sleep, sleep little one). I hope you remember these moments and stay connected to your heritage.",
  "metadata": {
    "event_type": "memory",
    "topic_tags": ["family", "language", "heritage", "grandparent"]
  }
}
```

**Expected Response:**
```json
{
  "interaction_id": "int-multilingual-001",
  "status": "processed",
  "created_at": "2024-11-13T11:15:00Z",
  "translated_preview": "Your parent shared a memory about learning Spanish phrases with your grandma..."
}
```

---

### **Edge Case 5: Maximum Metadata**

**Request:**
```json
{
  "relationship_id": "rel-abc123",
  "to_role_profile_id": "role-child-456",
  "body_text": "Test message with maximum metadata",
  "metadata": {
    "event_type": "milestone",
    "topic_tags": [
      "tag1", "tag2", "tag3", "tag4", "tag5",
      "tag6", "tag7", "tag8", "tag9", "tag10"
    ],
    "must_preserve_points": [
      "Point 1: Very important detail to remember",
      "Point 2: Another crucial moment",
      "Point 3: Specific quote or action",
      "Point 4: Emotional highlight",
      "Point 5: Final key takeaway"
    ],
    "media_ids": [
      "media-001", "media-002", "media-003",
      "media-004", "media-005", "media-006"
    ]
  }
}
```

**Expected Response:**
```json
{
  "interaction_id": "int-max-metadata-001",
  "status": "processed",
  "created_at": "2024-11-13T11:20:00Z",
  "translated_preview": "Your parent shared a memory with lots of details..."
}
```

---

## 🔄 Complete Test Flows

### **Flow 1: Complete Letter to Future Self Journey**

**Step 1: Child Submits Letter**
```json
POST /interactions
{
  "relationship_id": "rel-abc123",
  "to_role_profile_id": "role-child-future-456",
  "body_text": "Dear future me, today I'm 10 years old...",
  "metadata": {
    "event_type": "letter_to_future_self",
    "topic_tags": ["reflection", "goals", "memory"]
  }
}
```

**Step 2: Backend Processes**
- Validates auth
- Applies guardrails
- Stores with unlock_date = created_at + 1 year
- Returns success

**Step 3: Child Views Timeline (Letter Scheduled)**
```
GET /timeline?relationship_id=rel-abc123
```
Response includes:
```json
{
  "message_id": "msg-ltfs-001",
  "content": "[This letter from past you will arrive on November 13, 2025]",
  "unlock_status": "scheduled",
  "unlock_date": "2025-11-13T00:00:00Z"
}
```

**Step 4: One Year Later - Letter Unlocks**
```
GET /timeline?relationship_id=rel-abc123
```
Response now includes:
```json
{
  "message_id": "msg-ltfs-001",
  "content": "Dear future me, today I'm 10 years old...",
  "unlock_status": "unlocked"
}
```

---

### **Flow 2: Parent-Child Memory Exchange**

**Step 1: Parent Shares Memory**
```json
POST /interactions
{
  "relationship_id": "rel-abc123",
  "to_role_profile_id": "role-child-789",
  "body_text": "I remember your first steps...",
  "metadata": {
    "event_type": "memory",
    "media_ids": ["video-first-steps"]
  }
}
```

**Step 2: Child Receives Translated Version**
```
GET /timeline?relationship_id=rel-abc123
```
Child sees age-appropriate translation:
```json
{
  "content": "Your parent shared a memory about when you learned to walk!..."
}
```

**Step 3: Child Responds with Gratitude**
```json
POST /interactions
{
  "relationship_id": "rel-abc123",
  "to_role_profile_id": "role-parent-123",
  "body_text": "Thank you for sharing that! I wish I could remember...",
  "metadata": {
    "event_type": "gratitude"
  }
}
```

**Step 4: Parent Receives Response**
```
GET /timeline?relationship_id=rel-abc123
```
Parent sees child's original message (no translation needed)

---

### **Flow 3: Memory Search and Discovery**

**Step 1: User Searches for Birthday Memories**
```
GET /memories/similar?relationship_id=rel-abc123&query_text=birthday
```

**Step 2: User Clicks on a Memory**
- Frontend displays full memory
- Shows related memories below

**Step 3: User Finds Similar Memories**
```
GET /memories/similar?relationship_id=rel-abc123&source_memory_id=msg-birthday-001
```
- Backend returns semantically similar memories
- Sorted by similarity score

---

## 📋 Testing Checklist

### **For Backend Implementation:**

**POST /interactions:**
- [ ] Accepts valid requests
- [ ] Validates auth token
- [ ] Rejects missing required fields
- [ ] Handles empty body_text
- [ ] Processes metadata correctly
- [ ] Applies guardrails
- [ ] Stores to MongoDB
- [ ] Stores embedding to Pinecone
- [ ] Returns correct response format
- [ ] Handles errors gracefully

**GET /timeline:**
- [ ] Validates auth token
- [ ] Resolves viewer role
- [ ] Fetches correct messages
- [ ] Applies age gating
- [ ] Returns translated content
- [ ] Handles pagination
- [ ] Returns correct unlock status
- [ ] Includes media URLs (signed)

**GET /memories/similar:**
- [ ] Validates auth token
- [ ] Accepts text query
- [ ] Accepts source memory ID
- [ ] Generates embeddings
- [ ] Queries Pinecone
- [ ] Returns sorted by similarity
- [ ] Applies age gating
- [ ] Returns correct format

**Error Handling:**
- [ ] Returns 401 for invalid auth
- [ ] Returns 400 for validation errors
- [ ] Returns 403 for access denied
- [ ] Returns 451 for content blocked
- [ ] Returns 500 for server errors
- [ ] Provides clear error messages

---

**Test Data Version:** 1.0  
**Last Updated:** November 13, 2024  
**Status:** ✅ **READY FOR BACKEND TESTING**
