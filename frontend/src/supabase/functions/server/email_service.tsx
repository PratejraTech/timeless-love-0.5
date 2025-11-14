/**
 * Email Service using SendGrid
 * Handles transactional emails for signups, notifications, and product updates
 */

const SENDGRID_API_BASE = 'https://api.sendgrid.com/v3';

interface EmailData {
  to: string;
  toName?: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
  from?: string;
  fromName?: string;
}

/**
 * Send email via SendGrid
 */
export async function sendEmail(emailData: EmailData): Promise<{ success: boolean; error?: string }> {
  try {
    const apiKey = Deno.env.get('SENDGRID_API_KEY');
    
    if (!apiKey) {
      console.log('[SendGrid] API key not configured, email not sent');
      return { success: false, error: 'SendGrid API key not configured' };
    }

    const fromEmail = emailData.from || Deno.env.get('SENDGRID_FROM_EMAIL') || 'noreply@timelesslove.app';
    const fromName = emailData.fromName || 'Timeless Love';

    const response = await fetch(`${SENDGRID_API_BASE}/mail/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        personalizations: [
          {
            to: [
              {
                email: emailData.to,
                name: emailData.toName || undefined,
              },
            ],
          },
        ],
        from: {
          email: fromEmail,
          name: fromName,
        },
        subject: emailData.subject,
        content: [
          {
            type: 'text/html',
            value: emailData.htmlContent,
          },
          ...(emailData.textContent
            ? [
                {
                  type: 'text/plain',
                  value: emailData.textContent,
                },
              ]
            : []),
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('[SendGrid] Send email error:', errorData);
      return { success: false, error: `Failed to send email: ${errorData}` };
    }

    console.log('[SendGrid] Email sent to:', emailData.to);
    return { success: true };
  } catch (error) {
    console.error('[SendGrid] Error sending email:', error);
    return { success: false, error: String(error) };
  }
}

/**
 * Email Templates
 */

function getEmailTemplate(content: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      margin: 0;
      padding: 0;
      background-color: #fef7f4;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #5b8fa3 0%, #9333ea 100%);
      color: white;
      padding: 30px;
      text-align: center;
      border-radius: 10px 10px 0 0;
    }
    .header h1 {
      margin: 0;
      font-size: 28px;
    }
    .content {
      background: white;
      padding: 30px;
      border-radius: 0 0 10px 10px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .button {
      display: inline-block;
      padding: 12px 30px;
      background: linear-gradient(135deg, #9333ea 0%, #5b8fa3 100%);
      color: white;
      text-decoration: none;
      border-radius: 6px;
      margin: 20px 0;
      font-weight: 600;
    }
    .footer {
      text-align: center;
      padding: 20px;
      color: #666;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✨ Timeless Love</h1>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>Timeless Love - Preserving precious memories for future generations</p>
      <p>&copy; ${new Date().getFullYear()} Timeless Love. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Predefined email functions
 */

export async function sendWelcomeEmail(email: string, displayName: string) {
  const content = `
    <h2>Welcome to Timeless Love, ${displayName}! 🎉</h2>
    <p>Thank you for joining our family-centered memory preservation platform.</p>
    <p>We're thrilled to help you create a lasting legacy for your children with our secure, AI-enhanced platform.</p>
    
    <h3>Getting Started:</h3>
    <ul>
      <li>📸 Upload your first memory (photo, video, or note)</li>
      <li>👶 Add your children to your account</li>
      <li>⏰ Set up timed release schedules</li>
      <li>🤖 Explore AI-powered features</li>
    </ul>
    
    <a href="${Deno.env.get('APP_URL') || 'https://timelesslove.app'}" class="button">Start Creating Memories</a>
    
    <p>If you have any questions, our support team is here to help!</p>
    
    <p>With love,<br>The Timeless Love Team</p>
  `;

  return await sendEmail({
    to: email,
    toName: displayName,
    subject: 'Welcome to Timeless Love! 🎉',
    htmlContent: getEmailTemplate(content),
    textContent: `Welcome to Timeless Love, ${displayName}! Thank you for joining our platform.`,
  });
}

export async function sendTrialStartEmail(email: string, displayName: string, planName: string) {
  const content = `
    <h2>Your 30-Day Free Trial Has Started! 🎁</h2>
    <p>Hi ${displayName},</p>
    <p>Welcome to Timeless Love! Your free trial of the <strong>${planName}</strong> plan is now active.</p>
    
    <h3>Trial Benefits:</h3>
    <ul>
      <li>✅ Full access to all ${planName} features</li>
      <li>✅ Unlimited memory uploads during trial</li>
      <li>✅ No charges for 30 days</li>
      <li>✅ Cancel anytime</li>
    </ul>
    
    <p><strong>Important:</strong> Your trial ends on ${new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}. 
    After that, you'll be charged $${getPlanPrice(planName)}/month unless you cancel.</p>
    
    <a href="${Deno.env.get('APP_URL') || 'https://timelesslove.app'}" class="button">Get Started</a>
    
    <p>Make the most of your trial period!</p>
    
    <p>Best regards,<br>The Timeless Love Team</p>
  `;

  return await sendEmail({
    to: email,
    toName: displayName,
    subject: `Your ${planName} Trial Has Started! 🎁`,
    htmlContent: getEmailTemplate(content),
  });
}

export async function sendTrialReminderEmail(email: string, displayName: string, daysRemaining: number) {
  const content = `
    <h2>Your Trial Ends in ${daysRemaining} Days ⏰</h2>
    <p>Hi ${displayName},</p>
    <p>Just a friendly reminder that your Timeless Love trial will end in <strong>${daysRemaining} days</strong>.</p>
    
    ${daysRemaining <= 3 ? `
      <p style="background: #fff3cd; padding: 15px; border-radius: 6px; border-left: 4px solid #ffc107;">
        <strong>Action Required:</strong> If you'd like to continue using Timeless Love, no action is needed. 
        Your subscription will automatically activate. To cancel, please visit your account settings.
      </p>
    ` : ''}
    
    <h3>What You've Accomplished:</h3>
    <p>Check your account to see your memories and engagement stats!</p>
    
    <a href="${Deno.env.get('APP_URL') || 'https://timelesslove.app'}/dashboard" class="button">View Your Dashboard</a>
    
    <p>Questions? We're here to help!</p>
    
    <p>Best regards,<br>The Timeless Love Team</p>
  `;

  return await sendEmail({
    to: email,
    toName: displayName,
    subject: `Trial Ending Soon - ${daysRemaining} Days Left`,
    htmlContent: getEmailTemplate(content),
  });
}

export async function sendSubscriptionConfirmationEmail(email: string, displayName: string, planName: string) {
  const content = `
    <h2>Subscription Confirmed! 🎉</h2>
    <p>Hi ${displayName},</p>
    <p>Thank you for subscribing to Timeless Love ${planName}!</p>
    
    <h3>Your Subscription Details:</h3>
    <ul>
      <li><strong>Plan:</strong> ${planName}</li>
      <li><strong>Price:</strong> $${getPlanPrice(planName)}/month</li>
      <li><strong>Next billing date:</strong> ${new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}</li>
    </ul>
    
    <p>You now have full access to all premium features. Start preserving those precious memories!</p>
    
    <a href="${Deno.env.get('APP_URL') || 'https://timelesslove.app'}/dashboard" class="button">Go to Dashboard</a>
    
    <p>Thank you for trusting us with your family's memories.</p>
    
    <p>With gratitude,<br>The Timeless Love Team</p>
  `;

  return await sendEmail({
    to: email,
    toName: displayName,
    subject: 'Subscription Confirmed - Welcome to Timeless Love!',
    htmlContent: getEmailTemplate(content),
  });
}

export async function sendChildInvitationEmail(parentEmail: string, parentName: string, childName: string) {
  const content = `
    <h2>Great News! ${childName} Has Joined! 👶</h2>
    <p>Hi ${parentName},</p>
    <p><strong>${childName}</strong> has created an account and is now connected to your Timeless Love family!</p>
    
    <h3>What This Means:</h3>
    <ul>
      <li>You can now create and schedule memories for ${childName}</li>
      <li>Set up age-appropriate release schedules</li>
      <li>Track when ${childName} views their memories</li>
    </ul>
    
    <a href="${Deno.env.get('APP_URL') || 'https://timelesslove.app'}/dashboard" class="button">Create Your First Memory</a>
    
    <p>Start building a legacy today!</p>
    
    <p>Best regards,<br>The Timeless Love Team</p>
  `;

  return await sendEmail({
    to: parentEmail,
    toName: parentName,
    subject: `${childName} Has Joined Your Timeless Love Family!`,
    htmlContent: getEmailTemplate(content),
  });
}

export async function sendProductUpdateEmail(email: string, displayName: string, updateTitle: string, updateContent: string) {
  const content = `
    <h2>New Update: ${updateTitle} 🚀</h2>
    <p>Hi ${displayName},</p>
    <p>We've got exciting news to share with you!</p>
    
    ${updateContent}
    
    <a href="${Deno.env.get('APP_URL') || 'https://timelesslove.app'}/dashboard" class="button">Check It Out</a>
    
    <p>As always, we're committed to helping you preserve precious memories for your family.</p>
    
    <p>Best regards,<br>The Timeless Love Team</p>
  `;

  return await sendEmail({
    to: email,
    toName: displayName,
    subject: `New Feature: ${updateTitle}`,
    htmlContent: getEmailTemplate(content),
  });
}

export async function sendMemoryUploadConfirmationEmail(
  email: string,
  displayName: string,
  memoryTitle: string,
  recipientName: string
) {
  const content = `
    <h2>Memory Saved Successfully! 💝</h2>
    <p>Hi ${displayName},</p>
    <p>Your memory "<strong>${memoryTitle}</strong>" for ${recipientName} has been securely saved.</p>
    
    <h3>What's Next:</h3>
    <ul>
      <li>Your memory is safely encrypted and stored</li>
      <li>It will be delivered according to your schedule</li>
      <li>You can edit or update it anytime before delivery</li>
    </ul>
    
    <a href="${Deno.env.get('APP_URL') || 'https://timelesslove.app'}/memories" class="button">View All Memories</a>
    
    <p>Thank you for preserving this precious moment.</p>
    
    <p>With love,<br>The Timeless Love Team</p>
  `;

  return await sendEmail({
    to: email,
    toName: displayName,
    subject: `Memory Saved: ${memoryTitle}`,
    htmlContent: getEmailTemplate(content),
  });
}

export async function sendPasswordResetEmail(email: string, resetLink: string) {
  const content = `
    <h2>Reset Your Password 🔐</h2>
    <p>Hi there,</p>
    <p>We received a request to reset your password for your Timeless Love account.</p>
    
    <a href="${resetLink}" class="button">Reset Password</a>
    
    <p>This link will expire in 1 hour for security reasons.</p>
    
    <p>If you didn't request this, please ignore this email and your password will remain unchanged.</p>
    
    <p>Stay secure,<br>The Timeless Love Team</p>
  `;

  return await sendEmail({
    to: email,
    subject: 'Reset Your Timeless Love Password',
    htmlContent: getEmailTemplate(content),
  });
}

// Helper function to get plan prices
function getPlanPrice(planName: string): number {
  const prices: Record<string, number> = {
    'Basic': 5,
    'AI+': 10,
    'Helicopter Parent': 20,
  };
  return prices[planName] || 0;
}
