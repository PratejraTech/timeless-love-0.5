# Coming Soon Page - HubSpot Integration Setup

## 🎯 Overview

The Coming Soon page (`/components/ComingSoon.tsx`) captures early interest from potential customers with an emotionally compelling design and HubSpot form integration.

---

## 🚀 Quick Access

**URL Pattern:** Navigate to "Coming Soon" view  
**Route:** `currentView === 'coming-soon'`

To access programmatically:
```typescript
// In App.tsx or any component with navigation
setCurrentView('coming-soon');
```

---

## 📋 Features

### **1. Emotional Design**
- **Color Palette:** Cream (#f8f5f1), Soft Blue (#5b8fa3), Coral (#e07856)
- **Warm Typography:** Large, readable headings with emotional messaging
- **Feature Highlights:** 3 key value propositions (Timed Release, Privacy-First, AI-Enhanced)
- **Social Proof:** Dynamic counters showing waitlist momentum

### **2. Lead Capture Form**
Collects the following information:
- ✅ **First Name** (Required)
- ✅ **Last Name** (Required)
- ✅ **Email Address** (Required)
- ✅ **Number of Children** (Optional dropdown)

### **3. HubSpot Integration**
Submits form data directly to HubSpot Forms API for:
- Lead tracking
- Email automation
- CRM population
- Campaign analytics

---

## 🔧 HubSpot Setup Instructions

### **Step 1: Create HubSpot Form**

1. **Log into HubSpot**
   - Navigate to Marketing → Lead Capture → Forms
   - Click "Create form"

2. **Create Form Fields**
   Add these exact field names (HubSpot internal names):
   - `email` → Email (type: Email)
   - `firstname` → First Name (type: Text)
   - `lastname` → Last Name (type: Text)
   - `number_of_children` → Number of Children (type: Dropdown)

3. **Configure Number of Children Field**
   Create custom property if it doesn't exist:
   - Property name: `number_of_children`
   - Property type: Dropdown
   - Options:
     - `1` → 1 child
     - `2` → 2 children
     - `3` → 3 children
     - `4` → 4 children
     - `5+` → 5+ children
     - `expecting` → Expecting

4. **Form Settings**
   - Form name: "Coming Soon Waitlist"
   - Form type: "Embedded form"
   - Enable API submissions: ✅

5. **Get Form GUID**
   - After saving, go to form settings
   - Copy the Form GUID (looks like: `12345678-1234-1234-1234-123456789abc`)

### **Step 2: Get Your Portal ID**

1. Navigate to Settings (gear icon) → Account Setup → Account Defaults
2. Copy your **Hub ID** (this is your Portal ID)
3. It looks like: `47550316`

### **Step 3: Update the Code**

Open `/components/ComingSoon.tsx` and update these lines (around line 31-32):

```typescript
// REPLACE THESE VALUES
const portalId = '47550316'; // ← Replace with YOUR Hub ID
const formGuid = 'your-form-guid'; // ← Replace with YOUR Form GUID
```

**Example:**
```typescript
const portalId = '8765432'; // Your actual Hub ID
const formGuid = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'; // Your actual Form GUID
```

### **Step 4: Test the Integration**

1. Navigate to the Coming Soon page
2. Fill out the form with test data
3. Submit the form
4. Check HubSpot Contacts to verify the submission appears

---

## 🎨 Design Customization

### **Update Copy**

Edit `/components/ComingSoon.tsx`:

```typescript
// Main headline (line 98-101)
<h1 className="text-4xl md:text-6xl mb-6 text-[#2c2c2c] max-w-4xl mx-auto leading-tight">
  Messages Through Time,
  <br />
  <span className="text-[#5b8fa3]">Love That Lasts Forever</span>
</h1>

// Subheadline (line 103-107)
<p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
  Create a treasure chest of memories for your children. 
  Record messages, upload photos and videos that unlock at just the right moment.
</p>
```

### **Update Social Proof Numbers**

```typescript
// Social proof section (line 304-323)
<div className="text-center">
  <div className="text-3xl text-[#2c2c2c] mb-1">500+</div> {/* Update this */}
  <div className="text-sm">Families Waiting</div>
</div>
```

### **Update Feature Cards**

```typescript
// Feature 1: Timed Release (line 112-120)
// Feature 2: Privacy-First (line 122-130)
// Feature 3: AI-Enhanced (line 132-140)
```

---

## 📧 Email Automation (HubSpot)

### **Recommended Workflows**

#### **1. Welcome Email (Immediate)**
**Trigger:** Contact submits "Coming Soon Waitlist" form

**Email Content:**
```
Subject: You're on the list! 🎉

Hi {First Name},

Thank you for joining the Timeless Love waitlist!

You're now part of an exclusive group of families who will be the first to know when we launch. We're working hard to create a beautiful, secure platform where your family memories will be preserved forever.

What happens next?
✓ We'll send you updates as we get closer to launch
✓ You'll get early access before anyone else
✓ Exclusive founding member pricing

In the meantime, follow us on social media for sneak peeks!

With love,
The Timeless Love Team

P.S. Have questions? Just reply to this email!
```

#### **2. Launch Notification (When Ready)**
**Trigger:** Manual send to "Coming Soon Waitlist" segment

**Email Content:**
```
Subject: Timeless Love is LIVE! 🎊

Hi {First Name},

The wait is over! Timeless Love is officially live and ready for your family.

As a waitlist member, you get:
✓ 30-day free trial (no credit card required)
✓ 20% off your first year with code FOUNDER20
✓ Priority customer support

Start preserving your family's memories today →
[Get Started Button]

Questions? We're here to help!

The Timeless Love Team
```

#### **3. Engagement Sequence (Every 2 weeks)**
Send educational content to keep waitlist warm:
- Week 2: "5 Moments Worth Preserving Forever"
- Week 4: "How Timed Messages Create Magical Moments"
- Week 6: "Behind the Scenes: Building Timeless Love"

---

## 🔍 Analytics & Tracking

### **HubSpot Analytics Available:**

1. **Form Submissions**
   - Marketing → Lead Capture → Forms → Select "Coming Soon Waitlist"
   - View: Submissions, Views, Submission rate

2. **Contact Properties**
   - Filter contacts by: `number_of_children` property
   - Segment high-value leads (3+ children)

3. **Campaign Tracking**
   - Create campaign: "Coming Soon Launch"
   - Associate form with campaign
   - Track ROI and conversions

4. **Lead Scoring**
   Set up scoring based on:
   - Form submission: +10 points
   - Email opens: +5 points
   - Number of children: 3+ = +15 points
   - Conversion likelihood increases with engagement

---

## 🎯 Conversion Optimization Tips

### **A/B Test Ideas**

1. **Headline Variations**
   - Current: "Messages Through Time, Love That Lasts Forever"
   - Alt A: "Preserve Your Family's Story for Generations"
   - Alt B: "Create Time Capsules of Love for Your Children"

2. **CTA Button Text**
   - Current: "Join the Waitlist"
   - Alt A: "Get Early Access"
   - Alt B: "Reserve Your Spot"
   - Alt C: "Be First to Launch"

3. **Form Length**
   - Current: 4 fields (name, email, children)
   - Alt A: 2 fields (name, email only)
   - Alt B: 5 fields (add phone number)

### **Increase Conversions**

1. **Add Urgency**
   ```typescript
   <div className="bg-[#e07856]/10 border border-[#e07856] rounded-lg p-4 mb-6">
     <p className="text-[#e07856] text-center">
       🔥 Limited to first 1,000 families • {remainingSpots} spots left
     </p>
   </div>
   ```

2. **Add Trust Signals**
   - Customer testimonials (when available)
   - "Featured in" logos
   - Security badges (e.g., "Bank-level encryption")

3. **Add Incentive**
   ```typescript
   <p className="text-green-700 bg-green-50 rounded-lg p-4 text-center mb-6">
     🎁 Waitlist members get 3 months free + lifetime founder pricing
   </p>
   ```

---

## 🚨 Troubleshooting

### **Form Not Submitting**

1. **Check Browser Console**
   ```
   F12 → Console tab
   Look for errors related to HubSpot API
   ```

2. **Verify Portal ID and Form GUID**
   - Portal ID should be all numbers
   - Form GUID should be UUID format (xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)

3. **Check CORS**
   HubSpot Forms API allows cross-origin requests by default, but verify:
   - Settings → Account Setup → Domains & URLs
   - Add your domain to allowed list

4. **Test API Call Manually**
   ```bash
   curl -X POST \
     'https://api.hsforms.com/submissions/v3/integration/submit/YOUR_PORTAL_ID/YOUR_FORM_GUID' \
     -H 'Content-Type: application/json' \
     -d '{
       "fields": [
         {"objectTypeId": "0-1", "name": "email", "value": "test@example.com"},
         {"objectTypeId": "0-1", "name": "firstname", "value": "Test"}
       ]
     }'
   ```

### **Contacts Not Appearing in HubSpot**

1. Check spam folder in HubSpot Contacts
2. Verify form is published and active
3. Check form submission history in HubSpot
4. Ensure field names match exactly (case-sensitive)

### **Network Error**

```typescript
// Add more detailed error logging
} catch (err) {
  console.error('Full error details:', err);
  console.error('Error message:', err.message);
  console.error('Error stack:', err.stack);
  setError('Something went wrong. Please try again.');
}
```

---

## 📊 Success Metrics

### **Track These KPIs:**

1. **Conversion Rate**
   - Target: 15-25% of visitors submit form
   - Formula: (Submissions / Page Views) × 100

2. **Email Open Rate**
   - Target: 40-60% for welcome email
   - Industry average: 20-30%

3. **Launch Conversion**
   - Target: 15-30% of waitlist converts to trial
   - Track with: Campaign in HubSpot

4. **Lead Quality**
   - Segment by number_of_children
   - 3+ children = higher value leads

---

## 🔗 Integration with Existing System

### **Connect to Trial System**

When launching, update waitlist contacts:

```typescript
// In HubSpot workflow or backend
// When converting waitlist to trial:
import * as hubspot from './hubspot_service.tsx';

// Update contact lifecycle stage
await hubspot.updateContact(email, {
  lifecyclestage: 'opportunity',
  waitlist_converted: true,
  conversion_date: new Date().toISOString(),
});

// Track conversion event
await hubspot.trackEvent(email, 'waitlist_conversion', {
  plan_selected: planId,
  source: 'coming_soon_page',
});
```

### **Sync with SendGrid**

Add waitlist contacts to SendGrid list:

```typescript
// After HubSpot submission succeeds
import * as emailService from './email_service.tsx';

await emailService.addToWaitlist(formData.email, {
  firstName: formData.firstName,
  lastName: formData.lastName,
  numberOfChildren: formData.numberOfChildren,
});
```

---

## 📚 Files Modified

| File | Changes |
|------|---------|
| `/components/ComingSoon.tsx` | New component created |
| `/App.tsx` | Added route and view type |
| `/COMING_SOON_SETUP.md` | This documentation |

---

## ✅ Launch Checklist

Before going live with the Coming Soon page:

- [ ] Update Portal ID in `ComingSoon.tsx`
- [ ] Update Form GUID in `ComingSoon.tsx`
- [ ] Create HubSpot form with correct fields
- [ ] Set up welcome email automation
- [ ] Test form submission (check HubSpot Contacts)
- [ ] Customize copy and headlines
- [ ] Update social proof numbers
- [ ] Add company logo/branding
- [ ] Test on mobile devices
- [ ] Set up analytics tracking
- [ ] Configure email workflows
- [ ] Create launch campaign
- [ ] Test error states
- [ ] Verify privacy policy links work

---

## 🎉 You're Ready!

Once you've completed the HubSpot setup, the Coming Soon page will:
- ✅ Capture high-quality leads
- ✅ Build waitlist momentum
- ✅ Automatically populate your CRM
- ✅ Enable email automation
- ✅ Provide valuable analytics

**Next Steps:**
1. Complete HubSpot form setup
2. Update code with your IDs
3. Test the integration
4. Set up email automation
5. Drive traffic to the page!

---

**Questions?** Check HubSpot's [Forms API Documentation](https://developers.hubspot.com/docs/api/marketing/forms)
