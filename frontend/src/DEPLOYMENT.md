# Timeless Love - GCP Deployment Guide

Complete guide for deploying Timeless Love on Google Cloud Platform with GCS and Pinecone integration.

## 🏗️ Architecture Overview

```
Frontend (Static Site)
    ↓
Cloud Run (Hono Backend)
    ↓
├── Supabase (Auth + PostgreSQL KV Store)
├── Google Cloud Storage (Media Files)
└── Pinecone (Vector Search for Memories)
```

## 📋 Required Services & Accounts

### 1. Google Cloud Platform
- **Project**: Create a new GCP project
- **Billing**: Enable billing on the project
- **Service Account**: For GCS access

### 2. Supabase
- **Project**: Existing Supabase project for auth
- **Database**: PostgreSQL with KV table

### 3. Pinecone
- **Account**: Sign up at pinecone.io
- **Index**: Create a serverless index
  - Dimensions: 384
  - Metric: Cosine
  - Cloud: GCP (us-central1 recommended)

## 🔐 Environment Variables Required

### Backend (Supabase Edge Function / Cloud Run)

```bash
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_DB_URL=postgresql://postgres:[password]@db.your-project.supabase.co:5432/postgres

# Google Cloud Platform
GCP_PROJECT_ID=your-gcp-project-id
GCS_BUCKET_NAME=your-project-id-timeless-love-media
GCP_SERVICE_ACCOUNT_KEY={"type":"service_account",...}  # JSON string

# Pinecone Vector Database
PINECONE_API_KEY=your-pinecone-api-key
PINECONE_ENVIRONMENT=gcp-starter  # or your environment
PINECONE_INDEX_NAME=timeless-love-memories
PINECONE_INDEX_HOST=timeless-love-memories-xxxxx.svc.pinecone.io
```

### Frontend

```bash
# Only needs public Supabase info (already in utils/supabase/info.tsx)
```

## 🚀 Deployment Steps

### Step 1: Set Up Pinecone

```bash
# 1. Create account at https://www.pinecone.io/
# 2. Create a new index:
#    - Name: timeless-love-memories
#    - Dimensions: 384
#    - Metric: cosine
#    - Cloud: GCP
#    - Region: us-central1

# 3. Get your API key and environment from dashboard
```

### Step 2: Deploy Infrastructure with Terraform

```bash
# Navigate to terraform directory
cd terraform

# Create terraform.tfvars
cat > terraform.tfvars << EOF
project_id  = "your-gcp-project-id"
region      = "us-central1"
environment = "prod"
EOF

# Initialize and apply
terraform init
terraform apply
```

### Step 3: Configure GCP Service Account

```bash
# Create service account key
gcloud iam service-accounts keys create service-account-key.json \
  --iam-account=timeless-love-app@YOUR_PROJECT_ID.iam.gserviceaccount.com

# Save the JSON content as an environment variable
export GCP_SERVICE_ACCOUNT_KEY=$(cat service-account-key.json)
```

### Step 4: Populate Secrets in GCP Secret Manager

```bash
# Use the script from terraform/README.md to add all secrets
# Or use this helper script:

./scripts/populate-secrets.sh
```

### Step 5: Deploy Backend to Cloud Run

#### Option A: Using Supabase Edge Functions (Current Setup)

```bash
# Deploy to Supabase
supabase functions deploy make-server-b79fc48d

# Set environment variables
supabase secrets set GCP_PROJECT_ID=your-project-id
supabase secrets set GCS_BUCKET_NAME=your-bucket-name
supabase secrets set GCP_SERVICE_ACCOUNT_KEY="$(cat service-account-key.json)"
supabase secrets set PINECONE_API_KEY=your-api-key
supabase secrets set PINECONE_ENVIRONMENT=gcp-starter
supabase secrets set PINECONE_INDEX_NAME=timeless-love-memories
supabase secrets set PINECONE_INDEX_HOST=your-index-host
```

#### Option B: Using Cloud Run (Recommended for Production)

```bash
# 1. Create Dockerfile
cat > Dockerfile << 'EOF'
FROM denoland/deno:1.39.0

WORKDIR /app

# Copy server files
COPY supabase/functions/server ./

# Cache dependencies
RUN deno cache index.tsx

# Expose port
EXPOSE 8080

# Run the application
CMD ["deno", "run", "--allow-net", "--allow-env", "--allow-read", "index.tsx"]
EOF

# 2. Build and push Docker image
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/timeless-love-backend

# 3. Deploy to Cloud Run
gcloud run deploy timeless-love-backend \
  --image gcr.io/YOUR_PROJECT_ID/timeless-love-backend:latest \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --service-account timeless-love-app@YOUR_PROJECT_ID.iam.gserviceaccount.com \
  --set-env-vars="GCP_PROJECT_ID=YOUR_PROJECT_ID,GCS_BUCKET_NAME=YOUR_BUCKET" \
  --set-secrets="SUPABASE_URL=supabase-url:latest,SUPABASE_ANON_KEY=supabase-anon-key:latest,SUPABASE_SERVICE_ROLE_KEY=supabase-service-role-key:latest,PINECONE_API_KEY=pinecone-api-key:latest,PINECONE_ENVIRONMENT=pinecone-environment:latest,PINECONE_INDEX_NAME=pinecone-index-name:latest,GCP_SERVICE_ACCOUNT_KEY=gcp-service-account-key:latest"

# 4. Get the service URL
gcloud run services describe timeless-love-backend --region us-central1 --format='value(status.url)'
```

### Step 6: Update Frontend Configuration

If using Cloud Run instead of Supabase Functions:

```typescript
// In frontend code, replace:
// https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d

// With Cloud Run URL:
// https://timeless-love-backend-xxxxx-uc.a.run.app/make-server-b79fc48d
```

### Step 7: Deploy Frontend

#### Option A: Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

#### Option B: Firebase Hosting

```bash
# Build the app
npm run build

# Deploy to Firebase
firebase deploy --only hosting
```

#### Option C: Cloud Storage + Cloud CDN

```bash
# Build the app
npm run build

# Create bucket for static site
gsutil mb gs://timeless-love-frontend
gsutil web set -m index.html gs://timeless-love-frontend

# Upload files
gsutil -m cp -r dist/* gs://timeless-love-frontend/

# Make bucket public
gsutil iam ch allUsers:objectViewer gs://timeless-love-frontend
```

## 🔍 Verification & Testing

### 1. Test GCS Upload

```bash
# Create a test file
echo "test" > test.txt

# Upload using gsutil
gsutil cp test.txt gs://YOUR_BUCKET/test-user/test.txt

# Verify
gsutil ls gs://YOUR_BUCKET/test-user/
```

### 2. Test Pinecone Connection

```bash
curl -X POST "https://YOUR_INDEX-xxxxx.svc.pinecone.io/vectors/upsert" \
  -H "Api-Key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "vectors": [{
      "id": "test-1",
      "values": [0.1, 0.2, 0.3, ...],
      "metadata": {"test": true}
    }],
    "namespace": "test"
  }'
```

### 3. Test Backend Endpoints

```bash
# Health check (if implemented)
curl https://YOUR_BACKEND_URL/health

# Test upload (requires auth token)
curl -X POST https://YOUR_BACKEND_URL/make-server-b79fc48d/upload-memory \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "file=@test.jpg" \
  -F "title=Test Memory"
```

## 📊 Monitoring & Logging

### Cloud Run Logs

```bash
# View logs
gcloud run services logs read timeless-love-backend --region us-central1

# Stream logs
gcloud run services logs tail timeless-love-backend --region us-central1
```

### GCS Metrics

```bash
# View bucket usage
gsutil du -s gs://YOUR_BUCKET/

# List recent uploads
gsutil ls -l gs://YOUR_BUCKET/** | tail -20
```

### Pinecone Metrics

```bash
# Check index stats
curl "https://YOUR_INDEX-xxxxx.svc.pinecone.io/describe_index_stats" \
  -H "Api-Key: YOUR_API_KEY"
```

## 🔒 Security Checklist

- [ ] All secrets stored in Secret Manager (not in code)
- [ ] GCS bucket configured with appropriate IAM policies
- [ ] Service account has minimal required permissions
- [ ] CORS configured correctly on GCS bucket
- [ ] Signed URLs used for private file access
- [ ] Cloud Run service uses service account (not default)
- [ ] API keys rotated regularly
- [ ] Access logs enabled on GCS bucket

## 💰 Cost Optimization

### GCS
- Enable lifecycle policies to move old files to Nearline/Coldline
- Delete unused versions
- Compress files before upload

### Cloud Run
- Set min instances to 0 for dev environments
- Use appropriate CPU and memory limits
- Implement request batching where possible

### Pinecone
- Use namespace-based isolation (per user)
- Delete vectors for deleted memories
- Monitor index size and optimize dimensions

## 🐛 Troubleshooting

### GCS Upload Fails

```bash
# Check service account permissions
gcloud projects get-iam-policy YOUR_PROJECT_ID \
  --flatten="bindings[].members" \
  --filter="bindings.members:serviceAccount:timeless-love-app@*"

# Grant storage admin if needed
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:timeless-love-app@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/storage.admin"
```

### Pinecone Connection Errors

```bash
# Verify API key
curl "https://api.pinecone.io/indexes" \
  -H "Api-Key: YOUR_API_KEY"

# Check index exists
curl "https://api.pinecone.io/indexes/timeless-love-memories" \
  -H "Api-Key: YOUR_API_KEY"
```

### Cloud Run Cold Starts

```bash
# Set minimum instances (costs more but reduces latency)
gcloud run services update timeless-love-backend \
  --min-instances 1 \
  --region us-central1
```

## 📈 Scaling Considerations

### Current Capacity
- **Cloud Run**: Auto-scales 0-10 instances
- **GCS**: Unlimited storage
- **Pinecone**: Serverless, auto-scales

### Future Improvements
1. Add CDN for static assets
2. Implement caching layer (Redis)
3. Use Cloud Tasks for async processing
4. Add Cloud Armor for DDoS protection
5. Implement multi-region deployment

## 📞 Support & Resources

- **GCP Status**: https://status.cloud.google.com/
- **Pinecone Status**: https://status.pinecone.io/
- **Supabase Status**: https://status.supabase.com/

For issues, check logs first:
1. Cloud Run logs
2. Browser console
3. Supabase logs
4. GCS access logs
