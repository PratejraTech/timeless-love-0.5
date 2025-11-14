# ⚡ Coming Soon Page - 5-Minute Setup

## 🎯 What You Have

✅ **Beautiful waitlist page** with HubSpot integration  
✅ **Lead capture form** (name, email, # of children)  
✅ **Success/error states** built-in  
✅ **Mobile responsive** design  
✅ **Branded** with Timeless Love colors  

---

## 🚀 Setup in 3 Steps

### **Step 1: Create HubSpot Form** (10 min)

1. Go to HubSpot → Marketing → Forms → Create Form
2. Add these fields:
   - `email` (Email type)
   - `firstname` (Text type)
   - `lastname` (Text type)
   - `number_of_children` (Dropdown type)
3. Save and copy:
   - **Portal ID** (Hub ID from Settings)
   - **Form GUID** (from form settings)

---

### **Step 2: Update Code** (2 min)

Open `/components/ComingSoon.tsx`, find lines 31-32:

```typescript
// REPLACE THESE:
const portalId = '47550316'; // ← YOUR Hub ID here
const formGuid = 'your-form-guid'; // ← YOUR Form GUID here
```

**Example:**
```typescript
const portalId = '8765432';
const formGuid = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
```

Save the file. ✅

---

### **Step 3: Test** (3 min)

1. Navigate to Coming Soon page
2. Fill out test form:
   - First Name: Test
   - Last Name: User  
   - Email: test@example.com
3. Click "Join the Waitlist"
4. Check HubSpot Contacts for new entry

✅ **Working? You're done!**

---

## 🔗 Optional: Add Navigation Button

### **Option A: Add to Landing Page**

Update `/components/Landing.tsx`, add button in hero section:

```typescript
<Button
  onClick={() => onNavigate('coming-soon')}
  variant="outline"
  size="lg"
>
  Join Waitlist
</Button>
```

Update `onNavigate` prop type:
```typescript
onNavigate: (page: 'home' | 'about' | 'privacy' | 'pricing' | 'get-started' | 'app' | 'coming-soon') => void
```

### **Option B: Temporary Test Button**

Add anywhere for testing:
```typescript
<button onClick={() => setCurrentView('coming-soon')}>
  Test Coming Soon
</button>
```

---

## 📧 Bonus: Set Up Welcome Email (5 min)

1. HubSpot → Automation → Workflows
2. Create workflow:
   - **Trigger:** Contact submits "Coming Soon Waitlist" form
   - **Action:** Send email
3. Email template:

```
Subject: You're on the list! 🎉

Hi {First Name},

Thanks for joining the Timeless Love waitlist!

You'll be the first to know when we launch.

The Timeless Love Team
```

---

## ✅ Quick Checklist

- [ ] HubSpot form created
- [ ] Portal ID updated in code
- [ ] Form GUID updated in code
- [ ] Test form submitted
- [ ] Contact appears in HubSpot
- [ ] Welcome email workflow (optional)
- [ ] Navigation button added (optional)

---

## 🆘 Troubleshooting

**Form not submitting?**
- Check browser console (F12)
- Verify Portal ID is all numbers
- Verify Form GUID is UUID format

**Contact not in HubSpot?**
- Check form submission history in HubSpot
- Verify field names match exactly
- Check spam folder

**Need help?**
See full documentation: `/COMING_SOON_SETUP.md`

---

## 🎯 You're Ready!

**Time invested:** 15-20 minutes  
**What you get:**
- ✅ Lead capture system
- ✅ Email automation
- ✅ Launch momentum
- ✅ CRM integration

**Start building your waitlist!** 🚀

---

**Questions?** Read:
- `/COMING_SOON_COMPLETE.md` - Full summary
- `/COMING_SOON_SETUP.md` - Detailed guide
- `/NAVIGATION_GUIDE.md` - Navigation options
