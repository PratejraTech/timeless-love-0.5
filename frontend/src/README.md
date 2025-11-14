# 💝 Timeless Love - Family Memory Preservation Platform

> **Securely record, preserve, and share precious family memories with your children through timed-release technology.**

[![Production Ready](https://img.shields.io/badge/status-production%20ready-success)]()
[![Architecture](https://img.shields.io/badge/architecture-hybrid%20multi--database-blue)]()
[![Cloud](https://img.shields.io/badge/cloud-Google%20Cloud%20Platform-orange)]()

---

## 🎯 Overview

Timeless Love is a privacy-first family memory preservation platform that allows parents to:
- 📸 Upload photos, videos, and messages for their children
- ⏰ Schedule memories for future delivery (specific dates or ages)
- 🔒 Store content securely with encryption
- 🤖 Enhance memories with AI-powered enrichment
- 👨‍👩‍👧‍👦 Manage multiple children with separate timelines

---

## ✨ Key Features

### For Parents
- ✅ **Upload Memories**: Photos, videos, audio messages, documents
- ✅ **Timed Release**: Three release modes (Immediate, Scheduled, Age-Based)
- ✅ **Multiple Children**: Manage memories for all your children
- ✅ **AI Enrichment**: Automatic captions, object detection, tagging
- ✅ **Calendar View**: Visual timeline of scheduled releases
- ✅ **Secure Storage**: Private, encrypted cloud storage

### For Children
- ✅ **Timeline View**: Beautiful, chronological memory display
- ✅ **Age-Appropriate Access**: Only see released memories
- ✅ **Simple Authentication**: Security questions instead of passwords
- ✅ **Rich Media**: View photos, videos, and messages
- ✅ **Warm Design**: Family-friendly UI with cream, blue, and coral tones

### Platform Features
- ✅ **Hybrid Architecture**: PostgreSQL + MongoDB + GCS + Pinecone
- ✅ **Semantic Search**: AI-powered memory discovery
- ✅ **Content Moderation**: Safety-first approach (framework ready)
- ✅ **Analytics**: Track usage and engagement
- ✅ **Scalable**: Auto-scaling infrastructure on GCP

---

## 🏗️ Architecture

### Tech Stack

**Frontend**:
- React 18 + TypeScript
- Tailwind CSS v4
- Shadcn/UI components
- Lucide icons

**Backend**:
- Hono web framework
- Deno runtime
- Deployed on Supabase Edge Functions or Cloud Run

**Databases**:
- **PostgreSQL** (Supabase) - Structured data
- **MongoDB** (Atlas) - Flexible documents
- **GCS** - Binary files
- **Pinecone** - Vector embeddings

**Infrastructure**:
- Google Cloud Platform
- Terraform for IaC
- GCP Secret Manager
- Cloud Run for compute

### System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND LAYER                       │
│              React + TypeScript + Tailwind              │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│                   BACKEND LAYER                          │
│               Hono (Deno) on Cloud Run                   │
└──┬──────────┬────────────┬────────────┬─────────────────┘
   │          │            │            │
   ↓          ↓            ↓            ↓
┌──────┐  ┌────────┐  ┌────────┐  ┌──────────┐
│ Auth │  │ PostgreSQL │  │ MongoDB │  │ GCS    │  │ Pinecone │
│      │  │ (Supabase) │  │ (Atlas) │  │ (GCP)  │  │ (Vector) │
└──────┘  └────────┘  └────────┘  └────────┘  └──────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- GCP Account
- Supabase Account
- MongoDB Atlas Account
- Pinecone Account

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/timeless-love.git
cd timeless-love
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env with your credentials
```

### 4. Set Up Infrastructure

```bash
cd terraform
terraform init
terraform apply
```

### 5. Run Database Migrations

```bash
# Supabase
supabase db push

# MongoDB
mongosh "YOUR_MONGODB_URI" --file mongodb/schemas.js
```

### 6. Deploy Backend

```bash
# Option A: Supabase Edge Functions
supabase functions deploy server

# Option B: Cloud Run
gcloud builds submit --tag gcr.io/PROJECT_ID/timeless-love-backend
gcloud run deploy timeless-love-backend
```

### 7. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

---

## 📖 Documentation

| Document | Description |
|----------|-------------|
| [SYSTEM_SUMMARY.md](SYSTEM_SUMMARY.md) | Complete system overview |
| [VALIDATION_REPORT.md](VALIDATION_REPORT.md) | Feature & security validation |
| [INFRASTRUCTURE.md](INFRASTRUCTURE.md) | Architecture deep-dive |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Production deployment guide |
| [terraform/README.md](terraform/README.md) | Infrastructure setup |
| [mongodb/README.md](mongodb/README.md) | MongoDB configuration |

---

## 🗂️ Project Structure

```
timeless-love/
├── App.tsx                       # Main React app
├── components/                   # React components
│   ├── ui/                       # Shadcn/UI components
│   ├── ParentDashboard.tsx      # Parent interface
│   ├── ChildDashboard.tsx       # Child interface
│   ├── UploadMemory.tsx         # Upload interface
│   └── ...
├── supabase/
│   ├── migrations/              # Database migrations
│   │   ├── 20250111000001_initial_schema.sql
│   │   └── 20250111000002_auth_integration.sql
│   └── functions/server/        # Backend code
│       ├── index.tsx            # Main server
│       ├── gcs_service.tsx      # GCS integration
│       ├── mongodb_service.tsx  # MongoDB integration
│       └── pinecone_service.tsx # Pinecone integration
├── mongodb/
│   ├── schemas.js               # MongoDB schemas
│   └── README.md
├── terraform/
│   ├── main.tf                  # Infrastructure config
│   ├── variables.tf
│   └── outputs.tf
├── scripts/
│   └── populate-secrets.sh      # Helper scripts
└── styles/
    └── globals.css              # Global styles
```

---

## 🔐 Security

### Authentication
- Supabase Auth with JWT tokens
- Role-based access control (Parent/Child)
- Session management
- Account lockout protection

### Data Protection
- End-to-end HTTPS/TLS
- Encrypted storage
- Private storage buckets
- Time-limited signed URLs
- Row Level Security (RLS)

### Privacy
- GDPR-compliant design
- Data minimization
- User-controlled data
- Audit logging

---

## 🎨 Design System

### Colors
- **Cream**: `#FAF7F2` - Warm background
- **Soft Blue**: `#A7C7E7` - Trust and security
- **Coral**: `#FF9B85` - Warmth and love
- **Dark Blue**: `#2C5F7B` - Text and accents

### Typography
- Clean, readable fonts
- Comfortable line heights
- Proper hierarchy

### Components
- Shadcn/UI for consistency
- Lucide icons for clarity
- Tailwind for styling

---

## 📊 Database Schema

### PostgreSQL Tables
- `users` - User accounts
- `memories` - Core memory metadata
- `relationships` - Parent-child links
- `memory_recipients` - Access control
- `delivery_schedules` - Timed releases
- `tags` - Categorization
- `access_logs` - Audit trail

### MongoDB Collections
- `memory_enrichment` - AI analysis
- `user_preferences` - User settings
- `notifications` - Notification queue
- `analytics_events` - User activity
- `content_moderation` - Safety checks

---

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage

# E2E tests
npm run test:e2e
```

---

## 🚢 Deployment

### Development
```bash
npm run dev
```

### Staging
```bash
terraform workspace select staging
terraform apply
vercel --env=staging
```

### Production
```bash
terraform workspace select prod
terraform apply
vercel --prod
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

---

## 💰 Cost Estimation

For ~1000 active users:

| Service | Monthly Cost |
|---------|--------------|
| Supabase Pro | $25 |
| MongoDB Atlas M10 | $57 |
| GCS (100GB) | $2 |
| Cloud Run | $3 |
| Pinecone Serverless | $10 |
| Secret Manager | $0.54 |
| **Total** | **~$97** |

---

## 🗺️ Roadmap

### v1.0 (Current)
- [x] User authentication
- [x] Memory upload
- [x] Timed release
- [x] GCS integration
- [x] Basic AI enrichment

### v1.1 (Q1 2026)
- [ ] Email notifications
- [ ] Push notifications
- [ ] Advanced search
- [ ] Memory collections
- [ ] Mobile PWA

### v1.2 (Q2 2026)
- [ ] Real-time collaboration
- [ ] Video transcription
- [ ] Advanced AI features
- [ ] Social sharing
- [ ] Analytics dashboard

### v2.0 (Q3 2026)
- [ ] Native mobile apps
- [ ] Advanced content moderation
- [ ] Multi-language support
- [ ] Family tree visualization
- [ ] Premium features

---

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Supabase](https://supabase.com/) - Auth and database
- [MongoDB](https://www.mongodb.com/) - Document database
- [Pinecone](https://www.pinecone.io/) - Vector search
- [Google Cloud](https://cloud.google.com/) - Infrastructure
- [Shadcn/UI](https://ui.shadcn.com/) - UI components
- [Tailwind CSS](https://tailwindcss.com/) - Styling

---

## 📧 Contact

- **Email**: support@timelesslove.family
- **Website**: https://timelesslove.family
- **Documentation**: https://docs.timelesslove.family

---

## 🌟 Star History

[![Star History Chart](https://api.star-history.com/svg?repos=yourusername/timeless-love&type=Date)](https://star-history.com/#yourusername/timeless-love&Date)

---

<p align="center">
  Made with 💝 for families everywhere
</p>

<p align="center">
  <sub>Preserving today's moments for tomorrow's memories</sub>
</p>
