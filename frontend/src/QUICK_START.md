# ⚡ Quick Start - Launch in 15 Minutes

**Timeless Love - Coming Soon Page**

---

## 🎯 Goal
Launch the Coming Soon waitlist page to start collecting emails.

---

## ✅ 3 Steps to Launch

### **Step 1: HubSpot Setup** (10 min)

1. **Go to HubSpot**
   - Visit: https://app.hubspot.com
   - Log in (or create free account)

2. **Create Form**
   - Marketing → Lead Capture → Forms
   - Click "Create form"
   - Add these fields:
     * Email (required)
     * First Name (required)
     * Last Name (required)
     * Number of Children (optional dropdown)

3. **Get IDs**
   - **Portal ID:** Settings → Account Defaults → Hub ID
   - **Form GUID:** Form Settings → Copy GUID
   
   Example:
   ```
   Portal ID: 47550316
   Form GUID: a1b2c3d4-e5f6-7890-abcd-ef1234567890
   ```

---

### **Step 2: Update Code** (2 min)

1. **Open file:** `/components/ComingSoon.tsx`

2. **Find lines 31-32:**
   ```typescript
   const portalId = '47550316'; // ← YOUR Portal ID
   const formGuid = 'your-form-guid'; // ← YOUR Form GUID
   ```

3. **Replace with your values:**
   ```typescript
   const portalId = '8765432'; // Your actual number
   const formGuid = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'; // Your actual GUID
   ```

4. **Save file**

---

### **Step 3: Test & Launch** (3 min)

1. **Navigate to Coming Soon page**
   - The page should be accessible in your app

2. **Fill out form:**
   - First Name: Test
   - Last Name: User
   - Email: test@example.com
   - Number of Children: 2 children

3. **Submit**
   - Should see: "You're on the list! 🎉"

4. **Check HubSpot**
   - Contacts → Should see new contact
   - ✅ Working!

5. **🎉 LAUNCH!**

---

## 📧 Bonus: Welcome Email (5 min)

### **Create Workflow**

1. **Go to HubSpot**
   - Automation → Workflows
   - Create workflow

2. **Set Trigger**
   - Form submission: "Coming Soon Waitlist"

3. **Add Action**
   - Send email

4. **Email Template**
   ```
   Subject: You're on the list! 🎉

   Hi {{contact.firstname}},

   Thank you for joining the Timeless Love waitlist!

   You'll be the first to know when we launch.

   What's next:
   ✓ Launch updates as we build
   ✓ Early access before anyone else
   ✓ Exclusive founding member pricing

   Stay tuned!

   The Timeless Love Team
   ```

5. **Activate workflow**

6. **Test** by submitting form again

---

## 🎯 You're Done!

**Time invested:** 15-20 minutes

**What you have:**
- ✅ Live waitlist page
- ✅ HubSpot integration working
- ✅ Automated welcome emails
- ✅ Lead collection system

**What's next:**
- Drive traffic to Coming Soon page
- Monitor signups in HubSpot
- Send nurture emails every 2 weeks
- Build to 500-1,000 signups

---

## 📚 Need More Help?

**Detailed Guides:**
- `/COMING_SOON_SETUP.md` - Full HubSpot setup
- `/DEPLOYMENT_CHECKLIST.md` - Complete launch checklist
- `/DEPLOYMENT_ROADMAP.md` - Full timeline & milestones
- `/PRE_LAUNCH_SUMMARY.md` - Complete overview

**Quick Reference:**
- `/QUICK_SETUP_COMING_SOON.md` - 5-minute guide
- `/ENVIRONMENT_SETUP.md` - Environment variables

---

## 🚨 Troubleshooting

**Form not submitting?**
- Check browser console (F12)
- Verify Portal ID is correct (numbers only)
- Verify Form GUID is correct (UUID format)

**Contact not in HubSpot?**
- Check form submission history in HubSpot
- Verify form is published/active
- Check field name spelling

**Email not sending?**
- Verify workflow is active
- Check workflow history
- Test with different email address

---

## 🎉 Ready to Launch!

**Checklist:**
- [ ] Portal ID updated ✓
- [ ] Form GUID updated ✓
- [ ] Test submission works ✓
- [ ] Contact appears in HubSpot ✓
- [ ] Welcome email sends ✓

**All checked?** → **GO LIVE!** 🚀

---

**Start building your waitlist today!**
