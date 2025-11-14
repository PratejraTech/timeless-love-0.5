# HubSpot and Email Service Integration Setup

## Overview
Timeless Love now integrates with **HubSpot CRM** for contact management and analytics, and **SendGrid** for transactional email delivery.

## Features Integrated

### HubSpot CRM
- ✅ **Contact Management**: Automatically creates/updates contacts in HubSpot
- ✅ **Event Tracking**: Tracks signups, trial conversions, memory uploads, plan upgrades
- ✅ **User Profiling**: Stores custom properties (role, plan, trial status, children count)
- ✅ **Marketing Analytics**: Full funnel tracking from signup to conversion

### SendGrid Email Service
- ✅ **Welcome Emails**: Sent on parent signup
- ✅ **Trial Start Emails**: Sent when trial begins
- ✅ **Trial Reminder Emails**: Sent at 7, 3, and 1 day before trial ends
- ✅ **Subscription Confirmations**: Sent on successful payment
- ✅ **Child Join Notifications**: Sent to parents when child creates account
- ✅ **Product Update Emails**: For new features and announcements
- ✅ **Memory Upload Confirmations**: Sent after successful memory save

## Environment Variables Required

Add these environment variables to your Supabase project:

### HubSpot
```
HUBSPOT_API_KEY=your_hubspot_private_app_token_here
```

### SendGrid
```
SENDGRID_API_KEY=your_sendgrid_api_key_here
SENDGRID_FROM_EMAIL=noreply@timelesslove.app
```

### Optional
```
APP_URL=https://timelesslove.app
```

## How to Get API Keys

### HubSpot API Key
1. Log in to your HubSpot account
2. Go to Settings → Integrations → Private Apps
3. Create a new private app named "Timeless Love"
4. Grant the following scopes:
   - `crm.objects.contacts.write`
   - `crm.objects.contacts.read`
   - `analytics.behavioral_events.send`
5. Copy the generated token

### SendGrid API Key
1. Log in to your SendGrid account
2. Go to Settings → API Keys
3. Create a new API key with "Full Access"
4. Copy the generated key

## Tracked Events

### HubSpot Events
| Event Name | When Triggered | Data Captured |
|------------|----------------|---------------|
| `parent_signup` | Parent creates account | Plan ID, Signup date |
| `trial_signup` | Trial account created | Plan ID, Children count, Referral source |
| `trial_conversion` | Trial converts to paid | Plan ID, Conversion date |
| `memory_upload` | Memory uploaded | Memory type, Upload date |
| `plan_upgrade` | User upgrades plan | Old plan, New plan |
| `child_signup` | Child joins platform | Parent email, Child name |

### Email Templates
| Template | Trigger | Purpose |
|----------|---------|---------|
| Welcome Email | Parent signup | Onboarding & feature overview |
| Trial Start Email | Trial begins | Trial details & expiration date |
| Trial Reminder (7 days) | 7 days before trial ends | Reminder to continue |
| Trial Reminder (3 days) | 3 days before trial ends | Urgent reminder |
| Trial Reminder (1 day) | 1 day before trial ends | Final reminder |
| Subscription Confirmation | Payment succeeds | Receipt & next billing date |
| Child Join Notification | Child creates account | Notify parent of child join |
| Memory Upload Confirmation | Memory saved | Confirm successful upload |
| Product Update | Manual trigger | New features & improvements |

## Integration Points

### Parent Signup (`/signup-parent`)
```typescript
// HubSpot: Creates contact + tracks signup event
// SendGrid: Sends welcome email
```

### Trial Signup (`/create-trial-signup`)
```typescript
// HubSpot: Creates contact with trial properties + tracks trial event
// SendGrid: Sends trial start email with expiration date
```

### Checkout Session (`/create-checkout-session`)
```typescript
// Only payment processing, email sent via webhook
```

### Stripe Webhook (`/stripe-webhook`)
```typescript
// HubSpot: Updates subscription status
// SendGrid: Sends subscription confirmation email
```

## Testing

### Without API Keys
If API keys are not configured, the system will:
- Log warnings to console
- Continue functioning normally
- Skip HubSpot tracking
- Skip email sending

### With API Keys
Test the integration by:
1. Creating a parent account → Check HubSpot contact + Welcome email
2. Starting a trial → Check HubSpot event + Trial start email
3. Completing payment → Check subscription confirmation email

## HubSpot Custom Properties

The integration creates these custom properties in HubSpot:

| Property Name | Type | Description |
|--------------|------|-------------|
| `user_role` | Text | parent or child |
| `plan_id` | Text | basic, ai_plus, helicopter_parent |
| `subscription_status` | Text | trial, active, cancelled |
| `trial_status` | Text | active, inactive, converted |
| `number_of_children` | Number | Count of children |
| `referral_source` | Text | How they found us |
| `signup_date` | Date | Account creation date |

## Email Customization

All emails use a branded template with:
- Timeless Love gradient header
- Clean, professional design
- Responsive layout
- CTA buttons
- Warm, family-friendly tone

To customize, edit `/supabase/functions/server/email_service.tsx`

## Support

If emails are not sending:
1. Check environment variables are set
2. Verify SendGrid API key has "Full Access"
3. Check SendGrid sender authentication
4. Review server logs for errors

If HubSpot events aren't tracking:
1. Verify HubSpot API key is correct
2. Check private app has required scopes
3. Review server logs for errors
4. Confirm contacts are being created in HubSpot

## Production Checklist

- [ ] HubSpot private app created with correct scopes
- [ ] SendGrid account verified and sender authenticated
- [ ] Environment variables added to Supabase
- [ ] Test signup flow end-to-end
- [ ] Test trial signup flow
- [ ] Test payment completion
- [ ] Verify HubSpot contacts are created
- [ ] Verify emails are delivered
- [ ] Set up email reminder cron job (future)

## Future Enhancements

- [ ] Automated trial reminder emails (3, 7 days before expiration)
- [ ] Abandoned cart emails
- [ ] Re-engagement campaigns
- [ ] NPS surveys via email
- [ ] HubSpot workflow automations
- [ ] Email open/click tracking
- [ ] A/B testing for subject lines
