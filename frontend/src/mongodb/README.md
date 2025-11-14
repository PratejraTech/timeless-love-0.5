# Timeless Love - MongoDB Setup Guide

## 📋 Overview

MongoDB is used in Timeless Love for flexible document storage, particularly for:
- AI enrichment results (varying structure based on AI provider)
- User preferences (flexible settings)
- Notifications queue
- Analytics events (flexible event data)
- Content moderation results

## 🚀 Quick Start

### Option 1: MongoDB Atlas (Recommended for Production)

1. **Create MongoDB Atlas Account**
   ```bash
   # Visit https://www.mongodb.com/cloud/atlas
   # Sign up for free tier (M0)
   ```

2. **Create Cluster**
   - Choose GCP as cloud provider (for low latency)
   - Select `us-central1` region (same as your other services)
   - Choose M0 (Free tier) for development
   - Choose M10+ for production

3. **Configure Network Access**
   - Click "Network Access" in Atlas
   - Add IP: `0.0.0.0/0` (allow all - for Cloud Run)
   - Or add specific Cloud Run IPs for better security

4. **Create Database User**
   - Click "Database Access"
   - Add new database user
   - Username: `timeless_love_app`
   - Password: Generate strong password
   - Role: `Read and write to any database`

5. **Get Connection String**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy connection string
   - Replace `<password>` with your password
   - Replace `<dbname>` with `timeless_love`

   Example:
   ```
   mongodb+srv://timeless_love_app:<password>@cluster0.xxxxx.mongodb.net/timeless_love?retryWrites=true&w=majority
   ```

### Option 2: Self-Hosted MongoDB on GCP

1. **Create GCE Instance**
   ```bash
   gcloud compute instances create mongodb-instance \
     --zone=us-central1-a \
     --machine-type=n1-standard-1 \
     --image-family=ubuntu-2004-lts \
     --image-project=ubuntu-os-cloud \
     --boot-disk-size=50GB
   ```

2. **Install MongoDB**
   ```bash
   # SSH into instance
   gcloud compute ssh mongodb-instance --zone=us-central1-a

   # Install MongoDB
   wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
   echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
   sudo apt-get update
   sudo apt-get install -y mongodb-org

   # Start MongoDB
   sudo systemctl start mongod
   sudo systemctl enable mongod
   ```

3. **Configure MongoDB**
   ```bash
   # Edit config
   sudo nano /etc/mongod.conf

   # Update bindIp to allow external connections
   # net:
   #   bindIp: 0.0.0.0

   # Restart
   sudo systemctl restart mongod
   ```

4. **Create User**
   ```bash
   mongosh

   use admin
   db.createUser({
     user: "admin",
     pwd: "your-strong-password",
     roles: [ { role: "root", db: "admin" } ]
   })

   use timeless_love
   db.createUser({
     user: "timeless_love_app",
     pwd: "your-app-password",
     roles: [ { role: "readWrite", db: "timeless_love" } ]
   })
   ```

## 📊 Initialize Database Schema

1. **Download MongoDB Shell**
   ```bash
   # macOS
   brew install mongosh

   # Linux
   wget https://downloads.mongodb.com/compass/mongosh-latest-linux-x64.tgz
   tar -xzvf mongosh-latest-linux-x64.tgz
   sudo cp mongosh-*/bin/mongosh /usr/local/bin/
   ```

2. **Connect and Run Schema**
   ```bash
   # For Atlas
   mongosh "mongodb+srv://cluster0.xxxxx.mongodb.net/timeless_love" \
     --username timeless_love_app \
     --password your-password \
     --file mongodb/schemas.js

   # For self-hosted
   mongosh "mongodb://localhost:27017/timeless_love" \
     --username timeless_love_app \
     --password your-password \
     --file mongodb/schemas.js
   ```

## 🔐 Store Connection String in Secrets

### GCP Secret Manager

```bash
# Store MongoDB URI
echo -n "mongodb+srv://timeless_love_app:password@cluster0.xxxxx.mongodb.net/timeless_love?retryWrites=true&w=majority" | \
  gcloud secrets create mongodb-uri --data-file=-

# Store database name
echo -n "timeless_love" | \
  gcloud secrets create mongodb-database --data-file=-
```

### Supabase Secrets

```bash
# If using Supabase Edge Functions
supabase secrets set MONGODB_URI="mongodb+srv://..."
supabase secrets set MONGODB_DATABASE="timeless_love"
```

### Update Terraform

Add to `terraform/main.tf`:

```hcl
resource "google_secret_manager_secret" "mongodb_uri" {
  secret_id = "mongodb-uri"
  replication {
    auto {}
  }
}

resource "google_secret_manager_secret" "mongodb_database" {
  secret_id = "mongodb-database"
  replication {
    auto {}
  }
}
```

Update Cloud Run service to include MongoDB secrets:

```hcl
env {
  name = "MONGODB_URI"
  value_from {
    secret_key_ref {
      name = google_secret_manager_secret.mongodb_uri.secret_id
      key  = "latest"
    }
  }
}

env {
  name = "MONGODB_DATABASE"
  value_from {
    secret_key_ref {
      name = google_secret_manager_secret.mongodb_database.secret_id
      key  = "latest"
    }
  }
}
```

## 📚 Collections Overview

### 1. memory_enrichment
**Purpose**: Store AI-generated metadata for memories

**Sample Document**:
```json
{
  "memoryId": "uuid-here",
  "userId": "uuid-here",
  "aiCaption": "A beautiful family moment at the park",
  "detectedObjects": ["family", "park", "children"],
  "emotionalTone": "joyful",
  "ageAppropriate": true,
  "processingMetadata": {
    "provider": "openai",
    "model": "gpt-4-vision",
    "confidence": 0.95
  }
}
```

### 2. user_preferences
**Purpose**: Store flexible user settings

**Sample Document**:
```json
{
  "userId": "uuid-here",
  "theme": "light",
  "notifications": {
    "email": true,
    "push": true,
    "frequency": "daily"
  },
  "language": "en-US"
}
```

### 3. notifications
**Purpose**: Notification queue and history

**Sample Document**:
```json
{
  "userId": "uuid-here",
  "type": "memory_released",
  "title": "New Memory Available!",
  "message": "A special memory from Mom is now available to view",
  "relatedMemoryId": "uuid-here",
  "read": false
}
```

### 4. analytics_events
**Purpose**: Track user behavior and events

**Sample Document**:
```json
{
  "userId": "uuid-here",
  "eventType": "memory_upload",
  "eventData": {
    "fileType": "image",
    "fileSize": 2048000
  },
  "sessionId": "session-id"
}
```

### 5. content_moderation
**Purpose**: Store content moderation results

**Sample Document**:
```json
{
  "memoryId": "uuid-here",
  "status": "approved",
  "moderationResults": {
    "violence": 0.02,
    "adult": 0.01,
    "offensive": 0.00
  },
  "moderatedBy": "ai"
}
```

## 🔍 Querying Examples

### Get User's Enriched Memories
```javascript
db.memory_enrichment.find({ userId: "user-uuid" })
```

### Get Unread Notifications
```javascript
db.notifications.find({
  userId: "user-uuid",
  read: false
}).sort({ createdAt: -1 })
```

### Get User Analytics for Date Range
```javascript
db.analytics_events.find({
  userId: "user-uuid",
  createdAt: {
    $gte: ISODate("2025-01-01"),
    $lte: ISODate("2025-01-31")
  }
})
```

### Aggregation: Memory Enrichment Stats
```javascript
db.memory_enrichment.aggregate([
  { $match: { userId: "user-uuid" } },
  {
    $group: {
      _id: "$emotionalTone",
      count: { $sum: 1 }
    }
  },
  { $sort: { count: -1 } }
])
```

## 🛡️ Security Best Practices

1. **Enable Authentication**
   ```bash
   # In mongod.conf
   security:
     authorization: enabled
   ```

2. **Use TLS/SSL**
   - MongoDB Atlas enables this by default
   - For self-hosted, configure TLS certificates

3. **IP Allowlisting**
   - Restrict access to known IPs
   - Use VPC peering for GCP resources

4. **Regular Backups**
   - Atlas provides automated backups
   - For self-hosted, use `mongodump`:
   ```bash
   mongodump --uri="mongodb://..." --out=/backup/$(date +%Y%m%d)
   ```

5. **Monitor Access**
   ```javascript
   // Enable profiling
   db.setProfilingLevel(1, { slowms: 100 })
   
   // View slow queries
   db.system.profile.find().pretty()
   ```

## 📈 Performance Optimization

### Indexing Strategy
All recommended indexes are created by the schema script:
- Unique index on `memoryId` for enrichment
- Compound indexes for common queries
- TTL indexes for auto-cleanup

### Monitoring
```javascript
// Check index usage
db.memory_enrichment.aggregate([
  { $indexStats: {} }
])

// Database stats
db.stats()

// Collection stats
db.memory_enrichment.stats()
```

### Query Optimization
```javascript
// Use explain to optimize queries
db.notifications.find({ userId: "uuid", read: false })
  .explain("executionStats")
```

## 🔄 Data Migration

### From KV Store to MongoDB
```javascript
// Example migration script
const memories = await kv.getByPrefix('memory:');

for (const memory of memories) {
  if (memory.value.enrichment) {
    await mongoService.storeEnrichment({
      memoryId: memory.value.id,
      userId: memory.value.parentId,
      ...memory.value.enrichment
    });
  }
}
```

## 💰 Cost Estimation

### MongoDB Atlas
- **M0 (Free)**: 512 MB storage, shared RAM
- **M10**: ~$57/month, 10 GB storage, 2 GB RAM
- **M20**: ~$120/month, 20 GB storage, 4 GB RAM

### Self-Hosted on GCP
- **n1-standard-1**: ~$25/month
- **50 GB SSD**: ~$8/month
- **Total**: ~$33/month

## 🐛 Troubleshooting

### Connection Issues
```bash
# Test connection
mongosh "mongodb+srv://..." --eval "db.runCommand({ ping: 1 })"

# Check network access in Atlas
# Verify firewall rules for self-hosted
```

### Authentication Errors
```bash
# Verify user exists
mongosh "mongodb://..." --eval "db.getUsers()"

# Check user permissions
db.runCommand({ usersInfo: "timeless_love_app" })
```

### Performance Issues
```javascript
// Enable profiling
db.setProfilingLevel(1, { slowms: 100 })

// Check current operations
db.currentOp()

// Kill slow query
db.killOp(opId)
```

## 📚 Additional Resources

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [MongoDB Node.js Driver](https://mongodb.github.io/node-mongodb-native/)
- [Schema Validation](https://docs.mongodb.com/manual/core/schema-validation/)
- [Indexing Strategies](https://docs.mongodb.com/manual/indexes/)
- [Backup and Restore](https://docs.mongodb.com/manual/tutorial/backup-and-restore-tools/)
