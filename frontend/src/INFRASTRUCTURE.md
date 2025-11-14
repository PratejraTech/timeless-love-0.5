# Timeless Love - Infrastructure Documentation

## 🏛️ Architecture Overview

Timeless Love is deployed on Google Cloud Platform with the following architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND LAYER                        │
│  React + TypeScript + Tailwind → Vercel/Firebase Hosting   │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                       │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Cloud Run (Hono Backend)                           │  │
│  │  • Auto-scaling (1-10 instances)                     │  │
│  │  • Authenticated requests                            │  │
│  │  • RESTful API endpoints                             │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────┬───────────────┬────────────────┬──────────────┘
              │               │                │
              ↓               ↓                ↓
┌─────────────────┐ ┌──────────────┐ ┌────────────────────┐
│   DATA LAYER    │ │ STORAGE LAY. │ │   VECTOR LAYER     │
│                 │ │              │ │                    │
│  Supabase       │ │ Google Cloud │ │   Pinecone         │
│  PostgreSQL     │ │ Storage      │ │   Vector DB        │
│                 │ │              │ │                    │
│  • Auth         │ │ • Media      │ │ • Semantic Search  │
│  • KV Store     │ │ • Images     │ │ • Recommendations  │
│  • User Mgmt    │ │ • Videos     │ │ • AI Enrichment    │
└─────────────────┘ └──────────────┘ └────────────────────┘
```

## 📦 Service Breakdown

### 1. Frontend (React + TypeScript)
**Location**: Static hosting (Vercel/Firebase/GCS)
**Purpose**: User interface for parents and children
**Key Features**:
- Single-page application (SPA)
- Responsive design (mobile + desktop)
- Parent and child dashboards
- Memory upload interface
- Calendar view for scheduled releases
- Timeline view for children

**Tech Stack**:
- React 18
- TypeScript
- Tailwind CSS v4
- Shadcn/UI components
- Supabase Auth client

### 2. Backend (Hono on Deno)
**Location**: Supabase Edge Functions OR Cloud Run
**Purpose**: Business logic and API endpoints
**Key Features**:
- RESTful API
- Authentication middleware
- File upload handling
- Memory scheduling
- GCS integration
- Pinecone integration

**Endpoints**:
```
POST   /make-server-b79fc48d/signup-parent      → Create parent account
POST   /make-server-b79fc48d/signup-child       → Create child account
GET    /make-server-b79fc48d/get-user-profile   → Fetch user profile
POST   /make-server-b79fc48d/upload-memory      → Upload new memory
GET    /make-server-b79fc48d/get-memories       → Get parent's memories
GET    /make-server-b79fc48d/get-child-memories → Get child's released memories
GET    /make-server-b79fc48d/get-children       → Get parent's children
```

### 3. Database (Supabase PostgreSQL)
**Purpose**: User data and metadata storage
**Schema**:
```
Key-Value Store Pattern:
├── user:{userId}              → User profiles
├── memory:{memoryId}          → Memory metadata
├── parent_memories:{userId}   → Parent's memory list
├── child_memories:{userId}    → Child's memory list
├── schedule:{scheduleId}      → Delivery schedules
└── memory_schedule:{memoryId} → Memory to schedule mapping
```

**Data Models**:
- **User Profile**: id, email, displayName, role, dateOfBirth, etc.
- **Memory**: id, title, description, fileUrl, tags, releaseMode, enrichment
- **Schedule**: id, memoryId, releaseDate, releaseMode, status

### 4. Storage (Google Cloud Storage)
**Purpose**: Media file storage
**Bucket Structure**:
```
{project-id}-timeless-love-media/
├── {userId}/
│   ├── memories/
│   │   └── {memoryId}/
│   │       ├── {filename}.jpg
│   │       ├── {filename}.mp4
│   │       └── metadata.json
│   ├── thumbnails/
│   │   └── {memoryId}_thumb.jpg
│   └── profile/
│       └── avatar.jpg
```

**Features**:
- Private bucket with signed URLs
- Lifecycle policies (Standard → Nearline after 365 days)
- Versioning enabled
- CORS configured for web uploads
- IAM-based access control

### 5. Vector Database (Pinecone)
**Purpose**: AI-powered semantic search and recommendations
**Index Configuration**:
- **Name**: timeless-love-memories
- **Dimensions**: 384
- **Metric**: Cosine similarity
- **Cloud**: GCP
- **Region**: us-central1

**Namespace Strategy**:
- Each user has their own namespace (userId)
- Prevents data leakage between users
- Enables user-specific recommendations

**Metadata Stored**:
```json
{
  "userId": "uuid",
  "title": "Memory title",
  "description": "Description",
  "tags": ["family", "birthday"],
  "releaseDate": "2024-12-25",
  "emotionalTone": "joyful",
  "ageAppropriate": true
}
```

### 6. Secrets Management (GCP Secret Manager)
**Purpose**: Secure credential storage
**Secrets**:
- `supabase-url`
- `supabase-anon-key`
- `supabase-service-role-key`
- `pinecone-api-key`
- `pinecone-environment`
- `pinecone-index-name`
- `gcp-service-account-key`

## 🔐 Security Architecture

### Authentication Flow
```
1. User logs in → Supabase Auth
2. Receives JWT access token
3. Frontend includes token in requests
4. Backend validates token with Supabase
5. Proceeds with authorized request
```

### Authorization Layers
1. **Frontend**: Route-based protection
2. **Backend**: Token verification middleware
3. **Database**: User-specific data isolation
4. **Storage**: IAM policies + signed URLs
5. **Vector DB**: Namespace isolation

### Data Encryption
- **In Transit**: HTTPS/TLS everywhere
- **At Rest**: GCS encryption, Supabase encryption
- **Signed URLs**: Time-limited access to private files
- **Secrets**: GCP Secret Manager encryption

### Access Control Matrix

| Resource | Parent | Child | Public |
|----------|--------|-------|--------|
| Own memories | ✅ R/W | ❌ | ❌ |
| Child's unreleased memories | ✅ R | ❌ | ❌ |
| Child's released memories | ✅ R | ✅ R | ❌ |
| User profile | ✅ R/W | ✅ R | ❌ |
| Upload endpoint | ✅ | ❌ | ❌ |
| GCS bucket | Service Account only | ❌ | ❌ |

## 📊 Data Flow

### Upload Flow
```
1. Parent uploads file via frontend
   ↓
2. File sent to backend (multipart/form-data)
   ↓
3. Backend validates auth token
   ↓
4. File uploaded to GCS → Get signed URL
   ↓
5. Metadata stored in Supabase (KV)
   ↓
6. Vector embedding generated → Pinecone
   ↓
7. Delivery schedule created
   ↓
8. Response sent to frontend
```

### Scheduled Release Flow
```
1. Cron job checks schedules daily
   ↓
2. Find memories with releaseDate <= today
   ↓
3. Update memory status to "released"
   ↓
4. Send notification (future feature)
   ↓
5. Child can now view memory
```

### Vector Search Flow
```
1. User enters search query
   ↓
2. Backend generates embedding from query
   ↓
3. Query Pinecone in user's namespace
   ↓
4. Get top K similar memories by cosine similarity
   ↓
5. Fetch full memory data from KV store
   ↓
6. Return ranked results
```

## 🚀 Deployment Pipeline

### Development
```bash
# Local development
npm run dev              # Frontend
supabase start           # Local Supabase
deno run --watch server  # Backend
```

### Staging
```bash
# Deploy to staging environment
terraform workspace select staging
terraform apply
gcloud run deploy --tag=staging
vercel --prod --env=staging
```

### Production
```bash
# Production deployment
terraform workspace select prod
terraform apply
gcloud run deploy --tag=production
vercel --prod
```

## 📈 Scaling Strategy

### Current Capacity
- **Frontend**: CDN-cached, unlimited scale
- **Backend**: Auto-scales 0-10 instances
- **Database**: Supabase handles scaling
- **Storage**: GCS unlimited capacity
- **Vector DB**: Pinecone serverless auto-scales

### Performance Targets
- API response time: < 200ms (p95)
- File upload time: < 5s for 10MB file
- Page load time: < 2s (FCP)
- Vector search: < 100ms

### Horizontal Scaling
1. **Cloud Run**: Increase max instances
2. **GCS**: Already unlimited
3. **Pinecone**: Upgrade to dedicated pods
4. **Supabase**: Upgrade plan or migrate to self-hosted

### Vertical Scaling
1. **Cloud Run**: Increase CPU/memory per instance
2. **Pinecone**: Increase pods or switch to pod-based pricing

## 💰 Cost Breakdown

### Estimated Monthly Costs (1000 active users)

| Service | Usage | Cost |
|---------|-------|------|
| Cloud Run | ~100 hours/month | $2.40 |
| GCS Storage | 100 GB | $2.00 |
| GCS Operations | 1M reads | $0.40 |
| Supabase | Pro plan | $25.00 |
| Pinecone | Serverless | $10.00 |
| Secret Manager | 7 secrets | $0.42 |
| **Total** | | **~$40/month** |

### Cost Optimization
1. Use GCS lifecycle policies (move to Nearline)
2. Minimize Cloud Run min instances
3. Batch Pinecone operations
4. Compress media files
5. Use CDN for static assets

## 🔍 Monitoring & Observability

### Metrics to Track
- **Backend**: Request rate, error rate, latency
- **Storage**: Bucket size, upload success rate
- **Database**: Query performance, connection pool
- **Vector DB**: Search latency, index size

### Logging
```bash
# Cloud Run logs
gcloud logging read "resource.type=cloud_run_revision"

# GCS access logs
gsutil logging get gs://bucket-name

# Pinecone metrics
curl "https://api.pinecone.io/indexes/INDEX/stats"
```

### Alerting
- 5xx errors > 1% → Alert ops team
- Upload failures > 5% → Alert ops team
- GCS bucket > 80% quota → Alert admin
- Cloud Run instances = max → Scale alert

## 🛠️ Maintenance Tasks

### Daily
- Monitor error logs
- Check failed uploads
- Review scheduled releases

### Weekly
- Analyze storage costs
- Review access patterns
- Update dependencies

### Monthly
- Rotate API keys
- Review IAM policies
- Audit security settings
- Cost analysis and optimization

## 📚 Additional Resources

- [Terraform Configuration](terraform/)
- [Deployment Guide](DEPLOYMENT.md)
- [Environment Variables](.env.example)
- [GCS Service Code](supabase/functions/server/gcs_service.tsx)
- [Pinecone Service Code](supabase/functions/server/pinecone_service.tsx)

## 🆘 Emergency Procedures

### Service Outage
1. Check status pages (GCP, Supabase, Pinecone)
2. Review recent deployments
3. Check logs for errors
4. Rollback if needed
5. Communicate with users

### Data Loss
1. GCS versioning enabled → Restore from version
2. Supabase point-in-time recovery
3. Review backup procedures
4. Contact support if needed

### Security Incident
1. Rotate all API keys immediately
2. Review access logs
3. Disable compromised accounts
4. Audit all changes
5. Notify affected users if required
