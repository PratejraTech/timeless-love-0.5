# 🚀 Quick Start - Backend Testing

**For:** Backend developers ready to test endpoints  
**Time:** 5 minutes to get started

---

## ⚡ Fastest Way to Test

### **Step 1: Import Test Data (2 minutes)**

**Using Postman:**
```bash
1. Open Postman
2. Click Import → File
3. Select: /integration/test_data.json
4. Collection will be imported with 20+ tests
```

**Using Insomnia:**
```bash
1. Open Insomnia
2. Click Import → From File
3. Select: /integration/test_data.json
4. Tests ready to run
```

---

### **Step 2: Set Environment Variables (1 minute)**

**Required Variables:**
```bash
base_url = https://your-project.supabase.co/functions/v1/make-server-b79fc48d
child_user_token = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
parent_user_token = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
admin_user_token = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

### **Step 3: Run Your First Test (2 minutes)**

**Test 1: Submit Letter to Future Self**

```bash
POST {{base_url}}/interactions
Authorization: Bearer {{child_user_token}}
Content-Type: application/json

{
  "relationship_id": "rel-abc123-parent-child",
  "to_role_profile_id": "role-child-future-456",
  "body_text": "Dear future me, I hope you remember this day! I finally learned to ride my bike...",
  "metadata": {
    "event_type": "letter_to_future_self",
    "topic_tags": ["achievement", "memory"]
  }
}
```

**Expected Response (200):**
```json
{
  "interaction_id": "int-xyz789-ltfs-001",
  "status": "processed",
  "created_at": "2024-11-13T10:30:00Z",
  "translated_preview": "Your letter has been saved..."
}
```

---

## 📋 Quick Test Scenarios

### **Scenario 1: Parent Shares Memory**
```bash
# Copy from test_data.json → post_interactions_tests[1]
POST /interactions
Body: Parent birth memory with media
Expected: 200, interaction_id returned
```

### **Scenario 2: Child Views Timeline**
```bash
# Copy from test_data.json → get_timeline_tests[0]
GET /timeline?relationship_id=rel-abc123&limit=5
Expected: 200, messages array with unlock_status
```

### **Scenario 3: Search Birthday Memories**
```bash
# Copy from test_data.json → get_memories_similar_tests[0]
GET /memories/similar?relationship_id=rel-abc123&query_text=birthday
Expected: 200, matches array with similarity_score
```

---

## ❌ Quick Error Tests

### **Test 401: Missing Auth**
```bash
POST /interactions
# No Authorization header
Expected: 401, "UNAUTHORIZED"
```

### **Test 400: Empty Body**
```bash
POST /interactions
Body: { "relationship_id": "rel-abc123", "body_text": "" }
Expected: 400, "INVALID_BODY_TEXT"
```

### **Test 403: Wrong Relationship**
```bash
GET /timeline?relationship_id=rel-xyz999-other-family
# User doesn't have access
Expected: 403, "ACCESS_DENIED"
```

---

## 🔗 Quick Links

**Full Test Data:**
- `/integration/test_data.json` - All 20+ tests

**Complete Schemas:**
- `/integration/TEST_DATA_SCHEMAS.md` - All request/response formats

**Implementation Guide:**
- `/integration/BACKEND_TEAM_INTEGRATION_GUIDE.md` - How to build endpoints

**Compliance Rules:**
- `/integration/BACKEND_INTEGRATION_COMPLIANCE.md` - What frontend does/doesn't do

---

## 📊 Test Checklist

### **POST /interactions:**
- [ ] Accepts valid request
- [ ] Validates auth token
- [ ] Rejects empty body_text
- [ ] Processes metadata
- [ ] Returns interaction_id
- [ ] Returns correct status

### **GET /timeline:**
- [ ] Validates auth token
- [ ] Returns messages array
- [ ] Includes unlock_status
- [ ] Applies age gating
- [ ] Handles pagination
- [ ] Returns translated content

### **GET /memories/similar:**
- [ ] Validates auth token
- [ ] Accepts text query
- [ ] Returns matches array
- [ ] Includes similarity_score
- [ ] Sorts by relevance
- [ ] Returns correct count

---

## 🎯 Success Criteria

**Endpoint is Ready When:**
- ✅ All happy path tests pass
- ✅ All error tests return correct codes
- ✅ Response formats match schemas
- ✅ Auth validation works
- ✅ Content is properly gated
- ✅ Translations are applied

---

## 📞 Need Help?

**Stuck on Schemas?**
→ See `/integration/TEST_DATA_SCHEMAS.md`

**Need More Context?**
→ See `/integration/BACKEND_TEAM_INTEGRATION_GUIDE.md`

**Want to Understand Frontend?**
→ See `/integration/BACKEND_INTEGRATION_COMPLIANCE.md`

**Check Example Code?**
→ See `/lib/api/middleware.ts` and `/components/children/LetterToFutureSelf.tsx`

---

**Quick Start Version:** 1.0  
**Last Updated:** November 13, 2024  
**Status:** ✅ **READY TO TEST**
