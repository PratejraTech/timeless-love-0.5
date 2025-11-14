#!/bin/bash

# Timeless Love - Secret Manager Population Script
# This script helps populate GCP Secret Manager with required secrets

set -e

echo "🔐 Timeless Love - Secret Manager Setup"
echo "========================================"
echo ""

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ Error: gcloud CLI is not installed"
    echo "Please install it from: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Get project ID
PROJECT_ID=$(gcloud config get-value project 2>/dev/null)

if [ -z "$PROJECT_ID" ]; then
    echo "❌ Error: No GCP project selected"
    echo "Run: gcloud config set project YOUR_PROJECT_ID"
    exit 1
fi

echo "📦 Using GCP Project: $PROJECT_ID"
echo ""

# Function to create or update secret
create_or_update_secret() {
    local secret_name=$1
    local secret_value=$2
    
    # Check if secret exists
    if gcloud secrets describe "$secret_name" --project="$PROJECT_ID" &>/dev/null; then
        echo "  ↻ Updating existing secret: $secret_name"
        echo -n "$secret_value" | gcloud secrets versions add "$secret_name" \
            --project="$PROJECT_ID" \
            --data-file=-
    else
        echo "  ✓ Creating new secret: $secret_name"
        echo -n "$secret_value" | gcloud secrets create "$secret_name" \
            --project="$PROJECT_ID" \
            --replication-policy="automatic" \
            --data-file=-
    fi
}

# Supabase Configuration
echo "1️⃣  Supabase Configuration"
echo "   ----------------------"

read -p "   Supabase URL (https://xxx.supabase.co): " SUPABASE_URL
if [ -n "$SUPABASE_URL" ]; then
    create_or_update_secret "supabase-url" "$SUPABASE_URL"
else
    echo "   ⊘ Skipped"
fi
echo ""

read -p "   Supabase Anon Key: " SUPABASE_ANON_KEY
if [ -n "$SUPABASE_ANON_KEY" ]; then
    create_or_update_secret "supabase-anon-key" "$SUPABASE_ANON_KEY"
else
    echo "   ⊘ Skipped"
fi
echo ""

read -p "   Supabase Service Role Key: " SUPABASE_SERVICE_ROLE_KEY
if [ -n "$SUPABASE_SERVICE_ROLE_KEY" ]; then
    create_or_update_secret "supabase-service-role-key" "$SUPABASE_SERVICE_ROLE_KEY"
else
    echo "   ⊘ Skipped"
fi
echo ""

# Pinecone Configuration
echo "2️⃣  Pinecone Configuration"
echo "   ----------------------"

read -p "   Pinecone API Key: " PINECONE_API_KEY
if [ -n "$PINECONE_API_KEY" ]; then
    create_or_update_secret "pinecone-api-key" "$PINECONE_API_KEY"
else
    echo "   ⊘ Skipped"
fi
echo ""

read -p "   Pinecone Environment (e.g., gcp-starter): " PINECONE_ENVIRONMENT
if [ -n "$PINECONE_ENVIRONMENT" ]; then
    create_or_update_secret "pinecone-environment" "$PINECONE_ENVIRONMENT"
else
    echo "   ⊘ Skipped"
fi
echo ""

read -p "   Pinecone Index Name [timeless-love-memories]: " PINECONE_INDEX_NAME
PINECONE_INDEX_NAME=${PINECONE_INDEX_NAME:-timeless-love-memories}
create_or_update_secret "pinecone-index-name" "$PINECONE_INDEX_NAME"
echo ""

# MongoDB Configuration
echo "3️⃣  MongoDB Configuration"
echo "   ----------------------"

read -p "   MongoDB URI (connection string): " MONGODB_URI
if [ -n "$MONGODB_URI" ]; then
    create_or_update_secret "mongodb-uri" "$MONGODB_URI"
else
    echo "   ⊘ Skipped"
fi
echo ""

read -p "   MongoDB Database Name [timeless_love]: " MONGODB_DATABASE
MONGODB_DATABASE=${MONGODB_DATABASE:-timeless_love}
create_or_update_secret "mongodb-database" "$MONGODB_DATABASE"
echo ""

# GCP Service Account
echo "4️⃣  GCP Service Account Key"
echo "   -----------------------"

read -p "   Path to service account JSON file (or press Enter to skip): " SA_KEY_PATH
if [ -n "$SA_KEY_PATH" ] && [ -f "$SA_KEY_PATH" ]; then
    SA_KEY_CONTENT=$(cat "$SA_KEY_PATH")
    create_or_update_secret "gcp-service-account-key" "$SA_KEY_CONTENT"
    echo "   ✓ Service account key uploaded"
else
    echo "   ⊘ Skipped - you can upload this later"
fi
echo ""

# Summary
echo "========================================"
echo "✅ Secret setup complete!"
echo ""
echo "📝 Next steps:"
echo "   1. Verify secrets: gcloud secrets list --project=$PROJECT_ID"
echo "   2. Deploy infrastructure: cd terraform && terraform apply"
echo "   3. Deploy backend: See DEPLOYMENT.md"
echo ""
echo "💡 To view a secret:"
echo "   gcloud secrets versions access latest --secret=SECRET_NAME"
echo ""