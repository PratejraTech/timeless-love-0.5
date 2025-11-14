/**
 * HubSpot Integration Service
 * Handles contact management, event tracking, and analytics
 */

const HUBSPOT_API_BASE = 'https://api.hubapi.com';

interface HubSpotContact {
  email: string;
  firstname?: string;
  lastname?: string;
  phone?: string;
  // Custom properties
  user_role?: string;
  plan_id?: string;
  subscription_status?: string;
  trial_status?: string;
  number_of_children?: number;
  referral_source?: string;
  signup_date?: string;
}

interface HubSpotEvent {
  eventName: string;
  email: string;
  properties?: Record<string, any>;
}

/**
 * Create or update a contact in HubSpot
 */
export async function createOrUpdateContact(contact: HubSpotContact): Promise<{ success: boolean; error?: string }> {
  try {
    const apiKey = Deno.env.get('HUBSPOT_API_KEY');
    
    if (!apiKey) {
      console.log('[HubSpot] API key not configured, skipping contact creation');
      return { success: false, error: 'HubSpot API key not configured' };
    }

    const properties: Record<string, string> = {
      email: contact.email,
    };

    if (contact.firstname) properties.firstname = contact.firstname;
    if (contact.lastname) properties.lastname = contact.lastname;
    if (contact.phone) properties.phone = contact.phone;
    if (contact.user_role) properties.user_role = contact.user_role;
    if (contact.plan_id) properties.plan_id = contact.plan_id;
    if (contact.subscription_status) properties.subscription_status = contact.subscription_status;
    if (contact.trial_status) properties.trial_status = contact.trial_status;
    if (contact.number_of_children) properties.number_of_children = String(contact.number_of_children);
    if (contact.referral_source) properties.referral_source = contact.referral_source;
    if (contact.signup_date) properties.signup_date = contact.signup_date;

    const response = await fetch(`${HUBSPOT_API_BASE}/crm/v3/objects/contacts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        properties,
      }),
    });

    if (!response.ok) {
      // If contact exists, try to update instead
      if (response.status === 409) {
        return await updateContactByEmail(contact);
      }
      
      const errorData = await response.text();
      console.error('[HubSpot] Create contact error:', errorData);
      return { success: false, error: `Failed to create contact: ${errorData}` };
    }

    const data = await response.json();
    console.log('[HubSpot] Contact created:', contact.email);
    
    return { success: true };
  } catch (error) {
    console.error('[HubSpot] Error creating contact:', error);
    return { success: false, error: String(error) };
  }
}

/**
 * Update contact by email (when contact already exists)
 */
async function updateContactByEmail(contact: HubSpotContact): Promise<{ success: boolean; error?: string }> {
  try {
    const apiKey = Deno.env.get('HUBSPOT_API_KEY');
    
    if (!apiKey) {
      return { success: false, error: 'HubSpot API key not configured' };
    }

    const properties: Record<string, string> = {};

    if (contact.firstname) properties.firstname = contact.firstname;
    if (contact.lastname) properties.lastname = contact.lastname;
    if (contact.phone) properties.phone = contact.phone;
    if (contact.user_role) properties.user_role = contact.user_role;
    if (contact.plan_id) properties.plan_id = contact.plan_id;
    if (contact.subscription_status) properties.subscription_status = contact.subscription_status;
    if (contact.trial_status) properties.trial_status = contact.trial_status;
    if (contact.number_of_children) properties.number_of_children = String(contact.number_of_children);
    if (contact.referral_source) properties.referral_source = contact.referral_source;

    const response = await fetch(
      `${HUBSPOT_API_BASE}/crm/v3/objects/contacts/${contact.email}?idProperty=email`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          properties,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.error('[HubSpot] Update contact error:', errorData);
      return { success: false, error: `Failed to update contact: ${errorData}` };
    }

    console.log('[HubSpot] Contact updated:', contact.email);
    return { success: true };
  } catch (error) {
    console.error('[HubSpot] Error updating contact:', error);
    return { success: false, error: String(error) };
  }
}

/**
 * Track a custom event in HubSpot
 */
export async function trackEvent(event: HubSpotEvent): Promise<{ success: boolean; error?: string }> {
  try {
    const apiKey = Deno.env.get('HUBSPOT_API_KEY');
    
    if (!apiKey) {
      console.log('[HubSpot] API key not configured, skipping event tracking');
      return { success: false, error: 'HubSpot API key not configured' };
    }

    const response = await fetch(`${HUBSPOT_API_BASE}/events/v3/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        email: event.email,
        eventName: event.eventName,
        properties: event.properties || {},
        occurredAt: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('[HubSpot] Track event error:', errorData);
      return { success: false, error: `Failed to track event: ${errorData}` };
    }

    console.log('[HubSpot] Event tracked:', event.eventName, 'for', event.email);
    return { success: true };
  } catch (error) {
    console.error('[HubSpot] Error tracking event:', error);
    return { success: false, error: String(error) };
  }
}

/**
 * Add contact to a list
 */
export async function addContactToList(email: string, listId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const apiKey = Deno.env.get('HUBSPOT_API_KEY');
    
    if (!apiKey) {
      console.log('[HubSpot] API key not configured, skipping list addition');
      return { success: false, error: 'HubSpot API key not configured' };
    }

    // First, get contact by email
    const searchResponse = await fetch(
      `${HUBSPOT_API_BASE}/crm/v3/objects/contacts/search`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          filterGroups: [
            {
              filters: [
                {
                  propertyName: 'email',
                  operator: 'EQ',
                  value: email,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!searchResponse.ok) {
      return { success: false, error: 'Contact not found' };
    }

    const searchData = await searchResponse.json();
    
    if (!searchData.results || searchData.results.length === 0) {
      return { success: false, error: 'Contact not found' };
    }

    const contactId = searchData.results[0].id;

    // Add contact to list
    const response = await fetch(
      `${HUBSPOT_API_BASE}/contacts/v1/lists/${listId}/add`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          vids: [contactId],
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.error('[HubSpot] Add to list error:', errorData);
      return { success: false, error: `Failed to add to list: ${errorData}` };
    }

    console.log('[HubSpot] Contact added to list:', email, listId);
    return { success: true };
  } catch (error) {
    console.error('[HubSpot] Error adding to list:', error);
    return { success: false, error: String(error) };
  }
}

/**
 * Predefined event tracking functions
 */

export async function trackParentSignup(email: string, displayName: string, planId: string) {
  const [firstname, ...lastnameParts] = displayName.split(' ');
  const lastname = lastnameParts.join(' ');

  await createOrUpdateContact({
    email,
    firstname,
    lastname: lastname || undefined,
    user_role: 'parent',
    plan_id: planId,
    subscription_status: 'active',
    signup_date: new Date().toISOString(),
  });

  await trackEvent({
    eventName: 'parent_signup',
    email,
    properties: {
      plan_id: planId,
      signup_date: new Date().toISOString(),
    },
  });
}

export async function trackTrialSignup(
  email: string,
  displayName: string,
  planId: string,
  numberOfChildren: number,
  referralSource?: string
) {
  const [firstname, ...lastnameParts] = displayName.split(' ');
  const lastname = lastnameParts.join(' ');

  await createOrUpdateContact({
    email,
    firstname,
    lastname: lastname || undefined,
    user_role: 'parent',
    plan_id: planId,
    trial_status: 'active',
    number_of_children: numberOfChildren,
    referral_source: referralSource || 'unknown',
    signup_date: new Date().toISOString(),
  });

  await trackEvent({
    eventName: 'trial_signup',
    email,
    properties: {
      plan_id: planId,
      number_of_children: numberOfChildren,
      referral_source: referralSource || 'unknown',
      trial_start_date: new Date().toISOString(),
    },
  });
}

export async function trackTrialConversion(email: string, planId: string) {
  await createOrUpdateContact({
    email,
    trial_status: 'converted',
    subscription_status: 'active',
  });

  await trackEvent({
    eventName: 'trial_conversion',
    email,
    properties: {
      plan_id: planId,
      conversion_date: new Date().toISOString(),
    },
  });
}

export async function trackMemoryUpload(email: string, memoryType: string) {
  await trackEvent({
    eventName: 'memory_upload',
    email,
    properties: {
      memory_type: memoryType,
      upload_date: new Date().toISOString(),
    },
  });
}

export async function trackPlanUpgrade(email: string, oldPlan: string, newPlan: string) {
  await createOrUpdateContact({
    email,
    plan_id: newPlan,
  });

  await trackEvent({
    eventName: 'plan_upgrade',
    email,
    properties: {
      old_plan: oldPlan,
      new_plan: newPlan,
      upgrade_date: new Date().toISOString(),
    },
  });
}

export async function trackChildSignup(parentEmail: string, childName: string) {
  await trackEvent({
    eventName: 'child_signup',
    email: parentEmail,
    properties: {
      child_name: childName,
      signup_date: new Date().toISOString(),
    },
  });
}
