# 🔌 Backend Integration Documentation

This folder contains all documentation related to backend integration requirements and API specifications.

---

## 📂 Contents

### **1. AGENTS.md** ✨ NEW
**Purpose:** Comprehensive frontend architecture guide for AI-assisted backend integration  
**Audience:** OpenCode AI agent, backend developers merging frontend into Python backend

**Covers:**
- ✅ Structure: React SPA (NOT Next.js), folder layout, routing strategy
- ✅ Contracts: All TypeScript types/interfaces for backend-facing data
- ✅ API Layer: How FE talks to Python backend + middleware validation
- ✅ State & Domain Handling: Domain representation and caching
- ✅ Components: Generic vs domain-specific components (70+ components)
- ✅ Config & Env: API URLs, build config, deployment assumptions
- ✅ Tests: Frontend tests and API contract validation
- ✅ Domain Assumptions: All hard-coded domain logic (roles, event types, branding)
- ✅ Integration Checklist: Complete 6-phase integration plan

**Key Topics:**
- React SPA with Vite (NOT Next.js)
- Client-side routing in App.tsx
- APIMiddleware class with validation
- 3 backend endpoints (POST /interactions, GET /timeline, GET /memories/similar)
- Domain-specific: "Timeless Love" parent-child relationships
- Hard-coded assumptions and how to generalize
- Reference implementation: LetterToFutureSelf.tsx

---

### **2. BACKEND_INTEGRATION_COMPLIANCE.md**
**Purpose:** Complete compliance specification for frontend-backend integration  
**Audience:** Frontend developers, backend developers, QA engineers

**Covers:**
- ✅ Request shape requirements
- ✅ Forbidden frontend behaviors (with validation)
- ✅ Realtime integration guidelines (SSE/WebSocket)
- ✅ UI/UX responsibilities
- ✅ Frontend responsibilities checklist
- ✅ Alignment with Unified Blueprint
- ✅ Implementation details
- ✅ Validation & safeguards
- ✅ Testing compliance

**Key Topics:**
- Clean, minimal, domain-neutral request bodies
- Strict validation of forbidden fields (direction, domain, translator_model, etc.)
- No LLM calls in frontend
- No internal engine schemas
- Exact rendering of backend translations
- Compliance matrix

---

### **3. BACKEND_TEAM_INTEGRATION_GUIDE.md**
**Purpose:** Comprehensive guide for backend engineers implementing the LangGraph engine  
**Audience:** Backend developers, DevOps, architects

**Covers:**
- ✅ 3 required backend endpoints (POST /interactions, GET /timeline, GET /memories/similar)
- ✅ Detailed request/response specifications
- ✅ Authentication flow
- ✅ Example request/response flows
- ✅ Data storage schemas (MongoDB + Pinecone)
- ✅ Critical requirements (DO's and DON'Ts)
- ✅ Testing checklist
- ✅ Deployment notes

**Key Topics:**
- What frontend sends (clean requests only)
- What frontend NEVER sends (direction, domain, etc.)
- What backend must do (validate auth, resolve identity, determine direction, etc.)
- LangGraph processing workflow
- Guardrails application
- Age gating enforcement
- Storage requirements

---

### **4. TEST_DATA_SCHEMAS.md** ✨ NEW
**Purpose:** Complete test data for backend implementation and testing  
**Audience:** Backend developers, QA engineers, integration testers

**Covers:**
- ✅ Complete message schemas (TypeScript interfaces)
- ✅ POST /interactions test data (6 comprehensive scenarios)
- ✅ GET /timeline test data (3 scenarios with gating)
- ✅ GET /memories/similar test data (3 search scenarios)
- ✅ Error scenarios (7 error cases)
- ✅ Edge cases (5 edge cases)
- ✅ Complete test flows (3 end-to-end journeys)

**Includes:**
- Letter to Future Self examples
- Parent-child memory exchanges
- Encouragement messages
- Gratitude messages
- Milestone memories with media
- Long-form reflections
- Locked/unlocked message scenarios
- Age gating examples
- Pagination examples
- Search query examples
- Error responses (401, 400, 403, 451)
- Special characters, URLs, multilingual content
- Maximum metadata limits

---

### **5. test_data.json** ✨ NEW
**Purpose:** Machine-readable test data for automated testing  
**Audience:** Backend developers, QA automation, CI/CD pipelines

**Format:** JSON test suite with 20+ test cases

**Includes:**
- Test auth tokens (child, parent, admin, invalid)
- Test IDs (relationships, role_profiles, media)
- POST /interactions tests (5 scenarios)
- GET /timeline tests (3 scenarios)
- GET /memories/similar tests (3 scenarios)
- Error tests (6 error cases)
- Edge case tests (5 edge cases)

**Usage:**
```bash
# Import into Postman, Insomnia, or test automation
# Use {{variable}} syntax for token replacement
# Run entire test suite or individual tests
```

---

## 🎯 Quick Reference

### **Frontend Responsibilities:**
```
✅ Send clean, minimal requests
✅ Attach auth tokens automatically
✅ Pass raw user input only
✅ Render translations exactly as returned
✅ Handle loading/error states
✅ Respect backend gating decisions

❌ Never call LLMs directly
❌ Never construct internal schemas
❌ Never determine direction/domain
❌ Never transform backend responses
❌ Never bypass safety layers
❌ Never fabricate IDs
```

### **Backend Responsibilities:**
```
✅ Validate all auth tokens
✅ Resolve person → role_profile_id
✅ Determine direction from relationship
✅ Infer domain from context
✅ Select appropriate translator
✅ Run LangGraph processing
✅ Apply guardrails checks
✅ Enforce age gating
✅ Store audit trail
✅ Return role-appropriate views

❌ Never trust frontend-provided direction
❌ Never skip safety checks
❌ Never expose internal engine state
❌ Never return unfiltered content
```

---

## 🔗 Related Documentation

### **Frontend Implementation:**
- `/lib/api/middleware.ts` - API middleware with validation
- `/components/children/LetterToFutureSelf.tsx` - Reference implementation
- `/docs/LETTER_TO_FUTURE_SELF_DOCUMENTATION.md` - Feature documentation

### **Backend Infrastructure:**
- `/supabase/functions/server/index.tsx` - Server entry point
- `/mongodb/schemas.js` - MongoDB schemas
- `/terraform/` - Infrastructure as code

### **Testing:**
- `/__tests__/` - Frontend tests
- `/supabase/functions/server/*.test.tsx` - Backend tests
- `/RUN_TESTS.md` - Test execution guide

---

## 📊 API Endpoints

### **POST /make-server-b79fc48d/interactions**
Submit raw communication event for processing

**Request:**
```json
{
  "relationship_id": "rel-uuid",
  "to_role_profile_id": "role-uuid",
  "body_text": "Raw user input",
  "metadata": {
    "event_type": "memory",
    "topic_tags": ["family"],
    "must_preserve_points": ["key detail"],
    "media_ids": ["m1", "m2"]
  }
}
```

**Response:**
```json
{
  "interaction_id": "int-uuid",
  "status": "processed",
  "created_at": "2024-11-12T10:30:00Z",
  "translated_preview": "Backend translated content..."
}
```

---

### **GET /make-server-b79fc48d/timeline**
Fetch role-appropriate, already-translated messages

**Query:**
```
?relationship_id=rel-uuid&cursor=page2&limit=20
```

**Response:**
```json
{
  "messages": [
    {
      "message_id": "msg-123",
      "content": "Already translated for viewer",
      "created_at": "2024-11-12T10:30:00Z",
      "from_role": "parent",
      "to_role": "child",
      "unlock_status": "unlocked",
      "metadata": { "emotion": "love", "topics": ["family"] }
    }
  ],
  "next_cursor": "page3",
  "has_more": true
}
```

---

### **GET /make-server-b79fc48d/memories/similar**
Semantic RAG-based memory search

**Query:**
```
?relationship_id=rel-uuid&query_text=birthday&limit=10
```

**Response:**
```json
{
  "matches": [
    {
      "memory_id": "msg-456",
      "content": "Similar memory content...",
      "similarity_score": 0.89,
      "created_at": "2022-06-15T10:00:00Z",
      "metadata": { "topics": ["birthday"], "emotions": ["joy"] }
    }
  ],
  "total_count": 15
}
```

---

## 🔒 Security & Compliance

### **Authentication:**
- All endpoints require Bearer token
- Backend validates via Supabase Auth
- Person ID resolved from token
- Role profile determined server-side

### **Data Privacy:**
- Frontend never sees internal engine state
- Backend applies age gating before returning
- Guardrails enforce content safety
- Audit trail for all interactions

### **Validation:**
- Frontend validates forbidden fields at runtime
- Backend validates all required fields
- TypeScript types enforce contracts
- Clear error messages on violations

---

## 🧪 Testing Integration

### **Frontend Tests:**
```bash
npm test                    # Run all frontend tests
npm test -- middleware      # Test middleware validation
```

### **Backend Tests:**
```bash
cd supabase/functions/server
deno test --allow-all      # Run all backend tests
```

### **Integration Tests:**
```bash
npm run test:integration   # End-to-end workflow tests
```

---

## 🚀 Deployment Checklist

### **Frontend:**
- [x] Middleware implemented with validation
- [x] React hooks for API calls
- [x] Loading/error states handled
- [x] Auth token injection automatic
- [x] No LLM imports in codebase

### **Backend:**
- [ ] POST /interactions endpoint implemented
- [ ] GET /timeline endpoint implemented
- [ ] GET /memories/similar endpoint implemented
- [ ] Auth validation on all routes
- [ ] Guardrails integrated
- [ ] Age gating enforced
- [ ] MongoDB storage configured
- [ ] Pinecone vector search configured
- [ ] LangGraph engine deployed

### **Infrastructure:**
- [ ] Environment variables set
- [ ] Database connections tested
- [ ] API keys secured
- [ ] Monitoring configured
- [ ] Error tracking enabled
- [ ] Backup strategy in place

---

## 📞 Support

### **Questions About:**
- **Frontend Integration:** See `BACKEND_INTEGRATION_COMPLIANCE.md`
- **Backend Implementation:** See `BACKEND_TEAM_INTEGRATION_GUIDE.md`
- **API Contracts:** See both documents + `/lib/api/middleware.ts`
- **Example Usage:** See `/components/children/LetterToFutureSelf.tsx`

---

## ✅ Status

**Frontend:** ✅ **READY FOR INTEGRATION**  
**Backend:** ⏳ **PENDING IMPLEMENTATION**  
**Documentation:** ✅ **COMPLETE**

---

**Last Updated:** November 12, 2024  
**Maintained By:** Timeless Love Development Team