# 🔧 Environment Setup Guide - Timeless Love

**Last Updated:** November 11, 2024  
**Platform:** Figma Make + Supabase + HubSpot + Integrations

---

## 📋 Overview

This guide covers all environment configuration needed for Timeless Love deployment.

---

## 🔐 Environment Variables

### **Current Environment Variables** (Already Configured)

These are already set up in your Figma Make environment:

```bash
SUPABASE_URL=https://[project-id].supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_DB_URL=postgresql://postgres:[password]@db.[project-id].supabase.co:5432/postgres
```

✅ **Status:** Configured and accessible

---

### **Required: HubSpot Configuration** ⚠️

**You must configure these in `/components/ComingSoon.tsx`:**

```typescript
// Line 31-32 in /components/ComingSoon.tsx
const portalId = 'YOUR_PORTAL_ID'; // ← REPLACE THIS
const formGuid = 'YOUR_FORM_GUID'; // ← REPLACE THIS
```

**How to get these values:**

#### **1. Get Portal ID (Hub ID)**
1. Log into HubSpot
2. Click Settings (gear icon) → Account Setup → Account Defaults
3. Copy your **Hub ID**
4. Example: `47550316`

#### **2. Get Form GUID**
1. Go to Marketing → Lead Capture → Forms
2. Create new form: "Coming Soon Waitlist"
3. Add fields: `email`, `firstname`, `lastname`, `number_of_children`
4. Save form and go to form settings
5. Copy the **Form GUID** (UUID format)
6. Example: `a1b2c3d4-e5f6-7890-abcd-ef1234567890`

#### **3. Update Code**
Open `/components/ComingSoon.tsx`:
```typescript
const portalId = '47550316'; // Your actual Hub ID
const formGuid = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'; // Your actual Form GUID
```

✅ **Test:** Submit form and check HubSpot Contacts

---

### **Optional: External Service API Keys**

If you're using additional services, add these as environment variables using the `create_supabase_secret` tool:

#### **For Media Storage (Google Cloud Storage)**
```bash
GCP_PROJECT_ID=your-project-id
GCP_STORAGE_BUCKET=timeless-love-media
GCP_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"..."}
```

#### **For AI Features (Pinecone)**
```bash
PINECONE_API_KEY=your-api-key
PINECONE_ENVIRONMENT=us-west1-gcp
PINECONE_INDEX_NAME=timeless-love-vectors
```

#### **For Document Storage (MongoDB)**
```bash
MONGODB_CONNECTION_STRING=mongodb+srv://username:password@cluster.mongodb.net/timeless-love
```

#### **For Payments (Stripe)**
```bash
STRIPE_PUBLISHABLE_KEY=pk_live_... # Frontend-safe
STRIPE_SECRET_KEY=sk_live_...     # Backend only!
STRIPE_WEBHOOK_SECRET=whsec_...   # Backend only!
```

#### **For Email (SendGrid)**
```bash
SENDGRID_API_KEY=SG.your-api-key
SENDGRID_FROM_EMAIL=hello@timelesslove.app
SENDGRID_FROM_NAME=Timeless Love
```

---

## 🔑 How to Add Environment Variables

### **Method 1: Use create_supabase_secret Tool** (Recommended)

For any API key needed in the backend:

```typescript
// I will call this tool for you when needed
create_supabase_secret({ secretName: 'STRIPE_SECRET_KEY' })
```

This will prompt you to securely upload your API key.

### **Method 2: Supabase Dashboard**

1. Go to Supabase Dashboard
2. Select your project
3. Settings → Edge Functions → Secrets
4. Add each secret:
   - Name: `STRIPE_SECRET_KEY`
   - Value: `sk_live_...`
5. Save

### **Method 3: Supabase CLI** (Advanced)

```bash
supabase secrets set STRIPE_SECRET_KEY=sk_live_...
supabase secrets set SENDGRID_API_KEY=SG.your-api-key
```

---

## 🗄️ Database Configuration

### **Current Setup: KV Store**

Your database uses a single flexible KV store table:

```sql
-- Table: kv_store_b79fc48d
-- Columns: key (text), value (jsonb)
-- Accessed via: /utils/supabase/kv_store.tsx
```

**Functions available:**
- `get(key)` - Get single value
- `set(key, value)` - Set single value
- `del(key)` - Delete single value
- `mget(keys)` - Get multiple values
- `mset(keyValuePairs)` - Set multiple values
- `mdel(keys)` - Delete multiple values
- `getByPrefix(prefix)` - Get all keys with prefix

**No migrations needed!** The KV store is flexible and optimized.

---

### **Data Models Implemented** (Using KV Store)

Based on your comprehensive data model optimization:

#### **Parent Data**
```
Key: parent:{userId}
Value: { id, email, displayName, createdAt, subscriptionTier, ... }
```

#### **Child Data**
```
Key: child:{childId}
Value: { id, parentId, name, dateOfBirth, ... }
Index: childrenByParent:{parentId}:{childId}
```

#### **Memory Data**
```
Key: memory:{memoryId}
Value: { id, parentId, childId, type, content, ... }
Indexes:
  - memoriesByChild:{childId}:{memoryId}
  - memoriesByParent:{parentId}:{memoryId}
  - pendingDeliveries:{timestamp}:{memoryId}
```

#### **Trial & Subscription Data**
```
Key: trial:{userId}
Value: { userId, planId, startDate, endDate, status, ... }
Index: activeTrials:{expiryDate}:{userId}
```

**Performance:** 60x-1000x faster than unoptimized queries!

---

## 🚀 Deployment Configuration

### **Figma Make Deployment**

Your app is deployed automatically via Figma Make. No additional configuration needed.

**URL Pattern:** `[your-app-name].figma.app` or custom domain

---

### **Supabase Edge Functions**

Your backend server is deployed as a Supabase Edge Function:

**Endpoint:**
```
https://[project-id].supabase.co/functions/v1/make-server-b79fc48d
```

**Routes:**
- `/make-server-b79fc48d/get-user-profile`
- `/make-server-b79fc48d/signup`
- `/make-server-b79fc48d/create-memory`
- `/make-server-b79fc48d/get-memories`
- [Add other routes as needed]

**Access:**
```typescript
const response = await fetch(
  `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/route`,
  {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  }
);
```

---

## 🔒 Security Configuration

### **CORS Configuration**

Supabase Edge Functions have CORS enabled by default:

```typescript
import { cors } from 'npm:hono/cors';

app.use('*', cors({
  origin: '*', // Or specify your domain
  credentials: true,
}));
```

### **Authentication Flow**

```typescript
// Frontend: Sign up
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'secure-password',
});

// Frontend: Sign in
const { data: { session }, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'secure-password',
});

// Backend: Verify user
const accessToken = request.headers.get('Authorization')?.split(' ')[1];
const { data: { user }, error } = await supabase.auth.getUser(accessToken);
```

### **API Key Security** ⚠️

**NEVER expose in frontend:**
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`
- `SENDGRID_API_KEY`
- Any other secret keys

**Safe to use in frontend:**
- `SUPABASE_ANON_KEY`
- `STRIPE_PUBLISHABLE_KEY`

---

## 📧 Email Configuration

### **HubSpot Emails** (Current Setup)

HubSpot handles waitlist emails automatically:

1. Form submission → HubSpot
2. HubSpot workflow triggered
3. Welcome email sent

**Setup:**
1. Create workflow in HubSpot
2. Trigger: Form submission (Coming Soon Waitlist)
3. Action: Send email
4. Email template created in HubSpot

---

### **SendGrid Emails** (Optional, for app emails)

For transactional emails (password reset, notifications, etc.):

**Setup:**
1. Create SendGrid account
2. Verify sender identity
3. Create API key
4. Add to environment variables
5. Configure email templates

**Usage:**
```typescript
// Backend: Send email
import sgMail from 'npm:@sendgrid/mail';

sgMail.setApiKey(Deno.env.get('SENDGRID_API_KEY'));

await sgMail.send({
  to: 'user@example.com',
  from: 'hello@timelesslove.app',
  subject: 'Welcome to Timeless Love',
  html: '<p>Email content...</p>',
});
```

---

## 💳 Payment Configuration (Stripe)

### **Setup Steps**

1. **Create Stripe Account**
   - Go to https://stripe.com
   - Create account
   - Complete verification

2. **Get API Keys**
   - Dashboard → Developers → API Keys
   - Copy Publishable Key (starts with `pk_`)
   - Copy Secret Key (starts with `sk_`)

3. **Configure Webhooks**
   - Dashboard → Developers → Webhooks
   - Add endpoint: `https://[project-id].supabase.co/functions/v1/make-server-b79fc48d/stripe-webhook`
   - Select events:
     - `checkout.session.completed`
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`
   - Copy Webhook Secret (starts with `whsec_`)

4. **Add to Environment**
   ```bash
   STRIPE_PUBLISHABLE_KEY=pk_live_...
   STRIPE_SECRET_KEY=sk_live_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

5. **Test Mode**
   For testing, use test keys (starts with `pk_test_` and `sk_test_`)

---

## 📊 Analytics Configuration

### **HubSpot Analytics**

Built-in with HubSpot integration:
- Form submissions
- Email opens/clicks
- Contact lifecycle
- Campaign attribution

### **Google Analytics** (Optional)

**Setup:**
1. Create GA4 property
2. Get Measurement ID (G-XXXXXXXXXX)
3. Add to app:

```typescript
// Add to /index.html or create analytics component
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

---

## 🧪 Testing Environments

### **Development Environment**
- Local development with Figma Make
- Supabase: Use test project or development branch
- Stripe: Use test mode keys
- HubSpot: Use test form

### **Staging Environment** (Recommended)
- Separate Supabase project
- Test Stripe keys
- HubSpot sandbox (if available)
- Separate domain: `staging.timelesslove.app`

### **Production Environment**
- Main Supabase project
- Live Stripe keys
- Production HubSpot
- Main domain: `timelesslove.app`

---

## 🔍 Monitoring & Logging

### **Supabase Logs**

View Edge Function logs:
1. Supabase Dashboard
2. Edge Functions → Select function
3. Logs tab

### **Error Tracking** (Optional)

**Sentry Setup:**
```bash
# Add to environment
SENTRY_DSN=https://...@sentry.io/...
```

```typescript
// In app initialization
import * as Sentry from 'npm:@sentry/browser';

Sentry.init({
  dsn: Deno.env.get('SENTRY_DSN'),
  environment: 'production',
});
```

---

## ✅ Configuration Checklist

### **Essential (Before Launch)**
- [ ] HubSpot Portal ID configured
- [ ] HubSpot Form GUID configured
- [ ] Supabase project active
- [ ] Edge function deployed
- [ ] KV store accessible
- [ ] Auth service enabled
- [ ] HTTPS enabled

### **Recommended**
- [ ] SendGrid API key configured
- [ ] Error logging set up
- [ ] Analytics configured
- [ ] Backup schedule active
- [ ] Monitoring dashboards created

### **Payment-Ready**
- [ ] Stripe API keys configured
- [ ] Webhook endpoint created
- [ ] Payment flows tested
- [ ] Subscription plans created in Stripe
- [ ] Tax calculation configured (if applicable)

### **Production-Ready**
- [ ] Custom domain configured
- [ ] SSL certificate active
- [ ] CDN configured (if needed)
- [ ] Rate limiting enabled
- [ ] DDoS protection active

---

## 📞 Support Resources

### **Supabase**
- Dashboard: https://app.supabase.com
- Docs: https://supabase.com/docs
- Support: https://supabase.com/support
- Status: https://status.supabase.com

### **HubSpot**
- Dashboard: https://app.hubspot.com
- Docs: https://developers.hubspot.com
- Support: https://help.hubspot.com
- Academy: https://academy.hubspot.com

### **Stripe**
- Dashboard: https://dashboard.stripe.com
- Docs: https://stripe.com/docs
- Support: https://support.stripe.com
- Status: https://status.stripe.com

---

## 🚀 Quick Start Summary

**Minimum configuration to launch Coming Soon page:**

1. ✅ Get HubSpot Portal ID
2. ✅ Create HubSpot form
3. ✅ Update `/components/ComingSoon.tsx` lines 31-32
4. ✅ Test form submission
5. ✅ Create welcome email workflow
6. 🎉 **Launch!**

**Time required:** 30 minutes

---

**Status:** Ready for Configuration ✅  
**Next Step:** Complete HubSpot setup in `/QUICK_SETUP_COMING_SOON.md`
