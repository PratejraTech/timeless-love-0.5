# Timeless Love - GCP Infrastructure with Terraform

This directory contains Terraform configuration for deploying the Timeless Love application infrastructure on Google Cloud Platform.

## 📋 Prerequisites

1. **Google Cloud SDK** installed and configured
2. **Terraform** (>= 1.0) installed
3. **GCP Project** created
4. **Service Account** with appropriate permissions

## 🔑 Required GCP APIs

The following APIs will be automatically enabled by Terraform:
- Cloud Storage API
- Cloud Run API
- Cloud Build API
- Secret Manager API
- Cloud Resource Manager API
- IAM API

## 🚀 Infrastructure Components

### Storage
- **Main Media Bucket**: Stores all user-uploaded memories
  - Lifecycle policy: Moves to Nearline after 365 days
  - Versioning enabled for data protection
  - CORS configured for web uploads
  
### Compute
- **Cloud Run Service**: Hosts the Hono backend server
  - Auto-scaling (1-10 instances)
  - Service account with GCS and Secret Manager access
  - Environment variables from Secret Manager

### Security
- **Secret Manager**: Stores sensitive configuration
  - Supabase credentials
  - Pinecone API keys
  - GCP service account keys

### Networking
- **VPC Network**: Custom VPC for future expansion
- **Subnet**: Regional subnet for resources

## 📦 Setup Instructions

### 1. Initial Configuration

```bash
# Navigate to terraform directory
cd terraform

# Copy example variables file
cp terraform.tfvars.example terraform.tfvars

# Edit terraform.tfvars with your values
nano terraform.tfvars
```

### 2. Authenticate with GCP

```bash
# Login to GCP
gcloud auth login

# Set your project
gcloud config set project YOUR_PROJECT_ID

# Enable Application Default Credentials
gcloud auth application-default login
```

### 3. Create State Bucket (First Time Only)

```bash
# Create bucket for Terraform state
gsutil mb -p YOUR_PROJECT_ID -l us-central1 gs://timeless-love-terraform-state
gsutil versioning set on gs://timeless-love-terraform-state
```

### 4. Initialize Terraform

```bash
terraform init
```

### 5. Plan Infrastructure

```bash
terraform plan
```

### 6. Apply Infrastructure

```bash
terraform apply
```

Type `yes` when prompted to confirm.

## 🔐 Setting Up Secrets

After infrastructure is created, you need to populate the secrets:

```bash
# Supabase URL
echo -n "https://YOUR_PROJECT.supabase.co" | \
  gcloud secrets versions add supabase-url --data-file=-

# Supabase Anon Key
echo -n "YOUR_ANON_KEY" | \
  gcloud secrets versions add supabase-anon-key --data-file=-

# Supabase Service Role Key
echo -n "YOUR_SERVICE_ROLE_KEY" | \
  gcloud secrets versions add supabase-service-role-key --data-file=-

# Pinecone API Key
echo -n "YOUR_PINECONE_API_KEY" | \
  gcloud secrets versions add pinecone-api-key --data-file=-

# Pinecone Environment
echo -n "YOUR_PINECONE_ENV" | \
  gcloud secrets versions add pinecone-environment --data-file=-

# Pinecone Index Name
echo -n "timeless-love-memories" | \
  gcloud secrets versions add pinecone-index-name --data-file=-

# GCP Service Account Key (JSON)
gcloud secrets versions add gcp-service-account-key \
  --data-file=path/to/service-account-key.json
```

## 🗂️ User Storage Structure

Each user gets a folder structure in the main GCS bucket:

```
{PROJECT_ID}-timeless-love-media/
└── {userId}/
    ├── memories/
    │   └── {memoryId}/
    │       ├── original.jpg
    │       └── metadata.json
    ├── thumbnails/
    │   └── {memoryId}_thumb.jpg
    └── profile/
        └── avatar.jpg
```

## 📊 Resource Naming Convention

- **Buckets**: `{project_id}-timeless-love-{purpose}`
- **Service Account**: `timeless-love-app`
- **Cloud Run**: `timeless-love-backend`
- **Secrets**: `{service}-{key-name}`

## 🔄 Deployment Workflow

### Backend Deployment

```bash
# Build and push Docker image
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/timeless-love-backend

# Deploy to Cloud Run (done automatically by Terraform)
# Or manually update:
gcloud run deploy timeless-love-backend \
  --image gcr.io/YOUR_PROJECT_ID/timeless-love-backend:latest \
  --platform managed \
  --region us-central1 \
  --service-account timeless-love-app@YOUR_PROJECT_ID.iam.gserviceaccount.com
```

## 💰 Cost Estimation

Approximate monthly costs (assuming moderate usage):

- **Cloud Storage**: $0.02/GB/month (Standard)
- **Cloud Run**: $0.024/hour when active
- **Secret Manager**: $0.06/secret/month
- **Data Transfer**: $0.12/GB (egress)

**Estimated monthly cost**: $10-50 for small-scale usage

## 🛡️ Security Best Practices

1. ✅ Use Secret Manager for all sensitive data
2. ✅ Enable bucket versioning
3. ✅ Use signed URLs for private files
4. ✅ Service accounts with minimal permissions
5. ✅ VPC for network isolation
6. ✅ Regular security audits

## 🧹 Cleanup

To destroy all infrastructure:

```bash
terraform destroy
```

**Warning**: This will delete all resources including stored memories!

## 📝 Variables Reference

| Variable | Description | Default |
|----------|-------------|---------|
| `project_id` | GCP Project ID | Required |
| `region` | GCP Region | `us-central1` |
| `environment` | Environment name | `prod` |

## 🔧 Troubleshooting

### Issue: Terraform state locked

```bash
# Force unlock (use with caution)
terraform force-unlock LOCK_ID
```

### Issue: Permission denied

```bash
# Ensure service account has proper roles
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:SERVICE_ACCOUNT_EMAIL" \
  --role="roles/storage.admin"
```

### Issue: Secret not found

```bash
# List all secrets
gcloud secrets list

# Describe a specific secret
gcloud secrets describe SECRET_NAME
```

## 📚 Additional Resources

- [GCP Terraform Provider Docs](https://registry.terraform.io/providers/hashicorp/google/latest/docs)
- [Cloud Run Documentation](https://cloud.google.com/run/docs)
- [Cloud Storage Best Practices](https://cloud.google.com/storage/docs/best-practices)
- [Secret Manager Guide](https://cloud.google.com/secret-manager/docs)

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section
2. Review GCP documentation
3. Contact the infrastructure team
