import { Hono } from 'npm:hono@4';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';
import { gcsService } from './gcs_service.tsx';
import { pineconeService } from './pinecone_service.tsx';
import { mongoService } from './mongodb_service.tsx';
import * as hubspot from './hubspot_service.tsx';
import * as emailService from './email_service.tsx';
import * as guardrails from './guardrails_service.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Initialize storage bucket
const BUCKET_NAME = 'make-b79fc48d-memories';

async function initializeBucket() {
  const { data: buckets } = await supabase.storage.listBuckets();
  const bucketExists = buckets?.some(bucket => bucket.name === BUCKET_NAME);
  if (!bucketExists) {
    await supabase.storage.createBucket(BUCKET_NAME, { public: false });
    console.log('Created memories bucket');
  }
}

initializeBucket();

// Helper function to verify user authentication
async function verifyUser(request: Request) {
  const accessToken = request.headers.get('Authorization')?.split(' ')[1];
  if (!accessToken) {
    return { error: 'No access token provided', status: 401 };
  }
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    return { error: 'Unauthorized - invalid token', status: 401 };
  }
  
  return { user };
}

// Parent signup
app.post('/make-server-b79fc48d/signup-parent', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, displayName, planId } = body;

    if (!email || !password || !displayName) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: {
        display_name: displayName,
        role: 'parent',
        plan_id: planId || 'basic',
      },
      email_confirm: true, // Auto-confirm since email server isn't configured
    });

    if (authError) {
      console.log('Parent signup auth error:', authError);
      return c.json({ error: `Failed to create parent account: ${authError.message}` }, 400);
    }

    // Store user profile in KV store
    await kv.set(`user:${authData.user.id}`, {
      id: authData.user.id,
      email,
      displayName,
      role: 'parent',
      planId: planId || 'basic',
      subscriptionStatus: 'trial', // Will be updated after payment
      createdAt: new Date().toISOString(),
    });

    // Initialize GCS storage structure for user
    const gcsInit = await gcsService.initializeUserStorage(authData.user.id);
    if (!gcsInit.success) {
      console.warn('GCS initialization warning:', gcsInit.error);
      // Don't fail signup if GCS init fails
    }

    // Check for pending child invitations
    const pendingInvitations = await kv.get(`pending_invitations:${email}`) || [];
    const linkedChildren = [];

    if (pendingInvitations.length > 0) {
      console.log(`Found ${pendingInvitations.length} pending invitations for ${email}`);

      for (const invitationId of pendingInvitations) {
        const invitation = await kv.get(`invitation:${invitationId}`);
        
        if (invitation && invitation.status === 'pending') {
          const childId = invitation.childId;
          
          // Update child's status to active
          const childProfile = await kv.get(`user:${childId}`);
          if (childProfile) {
            childProfile.status = 'active';
            childProfile.parentId = authData.user.id;
            await kv.set(`user:${childId}`, childProfile);

            // Add child to parent's children list
            const parentChildren = await kv.get(`parent_children:${authData.user.id}`) || [];
            parentChildren.push(childId);
            await kv.set(`parent_children:${authData.user.id}`, parentChildren);

            // Mark invitation as accepted
            invitation.status = 'accepted';
            invitation.acceptedAt = new Date().toISOString();
            await kv.set(`invitation:${invitationId}`, invitation);

            linkedChildren.push({
              id: childId,
              name: childProfile.displayName,
            });

            console.log(`Linked child ${childProfile.displayName} to parent ${displayName}`);
          }
        }
      }

      // Clear pending invitations
      await kv.del(`pending_invitations:${email}`);
    }

    // HubSpot: Track parent signup
    hubspot.trackParentSignup(email, displayName, planId || 'basic').catch(err => 
      console.error('HubSpot tracking error:', err)
    );

    // Email: Send welcome email
    emailService.sendWelcomeEmail(email, displayName).catch(err => 
      console.error('Welcome email error:', err)
    );

    return c.json({ 
      success: true, 
      userId: authData.user.id,
      message: 'Parent account created successfully',
      linkedChildren: linkedChildren.length > 0 ? linkedChildren : undefined,
    });
  } catch (error) {
    console.log('Parent signup error:', error);
    return c.json({ error: `Server error during parent signup: ${error}` }, 500);
  }
});

// Child signup (age-appropriate with security questions)
app.post('/make-server-b79fc48d/signup-child', async (c) => {
  try {
    const body = await c.req.json();
    const { displayName, favoriteColor, petName, dateOfBirth, parentEmail } = body;

    if (!displayName || !favoriteColor || !petName || !dateOfBirth || !parentEmail) {
      return c.json({ error: 'Missing required fields. Parent email is required.' }, 400);
    }

    // Check if parent account exists
    const { data: parentAuthData, error: parentLookupError } = await supabase.auth.admin.listUsers();
    
    const parentUser = parentAuthData?.users?.find(
      user => user.email === parentEmail && user.user_metadata?.role === 'parent'
    );

    if (!parentUser) {
      // Parent doesn't exist - create pending child account and send invitation
      console.log('Parent not found, creating pending child account and sending invitation');

      // Generate child credentials
      const childEmail = `${displayName.toLowerCase().replace(/\s+/g, '')}${Date.now()}@timelesslove.family`;
      const password = `${favoriteColor}${petName}${dateOfBirth}`.replace(/\s+/g, '');

      // Create child account with pending status
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: childEmail,
        password,
        user_metadata: {
          display_name: displayName,
          role: 'child',
          date_of_birth: dateOfBirth,
          favorite_color: favoriteColor,
          parent_email: parentEmail,
          status: 'pending_parent', // Pending until parent joins
        },
        email_confirm: true,
      });

      if (authError) {
        console.log('Child signup auth error:', authError);
        return c.json({ error: `Failed to create child account: ${authError.message}` }, 400);
      }

      // Store child profile with pending status
      await kv.set(`user:${authData.user.id}`, {
        id: authData.user.id,
        displayName,
        role: 'child',
        dateOfBirth,
        favoriteColor,
        petName,
        parentEmail,
        status: 'pending_parent',
        createdAt: new Date().toISOString(),
      });

      // Create parent invitation record
      const invitationId = crypto.randomUUID();
      await kv.set(`invitation:${invitationId}`, {
        id: invitationId,
        parentEmail,
        childId: authData.user.id,
        childName: displayName,
        status: 'pending',
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
      });

      // Add to pending invitations list
      const pendingInvitations = await kv.get(`pending_invitations:${parentEmail}`) || [];
      pendingInvitations.push(invitationId);
      await kv.set(`pending_invitations:${parentEmail}`, pendingInvitations);

      // Send invitation email to parent
      // Note: This requires Supabase email configuration
      // For now, we'll log the invitation and return details to show to the child
      try {
        // In production, you would send an actual email here
        // For prototype, we'll create a notification that can be retrieved
        console.log(`Invitation email should be sent to ${parentEmail} for child ${displayName}`);
        
        // Store notification for when parent signs up
        await kv.set(`parent_notification:${parentEmail}`, {
          type: 'child_invitation',
          childName: displayName,
          message: `Your child ${displayName} has created an account and is waiting to connect with you on Timeless Love!`,
          invitationId,
          createdAt: new Date().toISOString(),
        });
      } catch (emailError) {
        console.error('Failed to send invitation email:', emailError);
        // Continue anyway - parent can still sign up independently
      }

      return c.json({ 
        success: true,
        userId: authData.user.id,
        childEmail,
        status: 'pending_parent',
        message: 'Account created! We\'ve invited your parent to join Timeless Love.',
        parentInvited: true,
        parentEmail,
        loginHint: `Remember: ${displayName}, ${favoriteColor}, ${petName}`,
      });
    }

    // Parent exists - create active child account and link immediately
    console.log('Parent found, creating active child account');

    const childEmail = `${displayName.toLowerCase().replace(/\s+/g, '')}${Date.now()}@timelesslove.family`;
    const password = `${favoriteColor}${petName}${dateOfBirth}`.replace(/\s+/g, '');

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: childEmail,
      password,
      user_metadata: {
        display_name: displayName,
        role: 'child',
        date_of_birth: dateOfBirth,
        favorite_color: favoriteColor,
        parent_email: parentEmail,
        parent_id: parentUser.id,
        status: 'active',
      },
      email_confirm: true,
    });

    if (authError) {
      console.log('Child signup auth error:', authError);
      return c.json({ error: `Failed to create child account: ${authError.message}` }, 400);
    }

    // Store child profile
    await kv.set(`user:${authData.user.id}`, {
      id: authData.user.id,
      displayName,
      role: 'child',
      dateOfBirth,
      favoriteColor,
      petName,
      parentEmail,
      parentId: parentUser.id,
      status: 'active',
      createdAt: new Date().toISOString(),
    });

    // Add child to parent's children list
    const parentChildren = await kv.get(`parent_children:${parentUser.id}`) || [];
    parentChildren.push(authData.user.id);
    await kv.set(`parent_children:${parentUser.id}`, parentChildren);

    // Notify parent of new child account
    await kv.set(`parent_notification:${parentEmail}:${Date.now()}`, {
      type: 'child_joined',
      childName: displayName,
      childId: authData.user.id,
      message: `${displayName} has created an account and is now connected to you on Timeless Love!`,
      createdAt: new Date().toISOString(),
    });

    return c.json({ 
      success: true,
      userId: authData.user.id,
      childEmail,
      status: 'active',
      message: 'Child account created and linked to parent successfully',
      parentFound: true,
      loginHint: `Remember: ${displayName}, ${favoriteColor}, ${petName}`,
    });
  } catch (error) {
    console.log('Child signup error:', error);
    return c.json({ error: `Server error during child signup: ${error}` }, 500);
  }
});

// Get user profile
app.get('/make-server-b79fc48d/get-user-profile', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  const profile = await kv.get(`user:${authResult.user.id}`);
  if (!profile) {
    return c.json({ error: 'User profile not found' }, 404);
  }

  return c.json({ profile });
});

// Upload memory
app.post('/make-server-b79fc48d/upload-memory', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const tags = formData.get('tags') as string;
    const releaseMode = formData.get('releaseMode') as string;
    const recipientId = formData.get('recipientId') as string;
    const releaseDate = formData.get('releaseDate') as string;
    const unlockAge = formData.get('unlockAge') as string;

    if (!file || !title || !releaseMode) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    // ============================================
    // GUARDRAILS: CONTENT MODERATION & VALIDATION
    // ============================================
    console.log('🛡️ Running guardrails for upload...');

    // Prepare content for validation
    const fileBuffer = await file.arrayBuffer();
    const textContent = `${title}\n${description || ''}`;
    const contentType = file.type.startsWith('image/') ? 'image' : 
                       file.type.startsWith('video/') ? 'video' : 'mixed';

    // Run comprehensive content validation
    const validation = await guardrails.validateContentUpload({
      userId: authResult.user!.id,
      contentType,
      textContent,
      imageData: contentType === 'image' ? Buffer.from(fileBuffer) : undefined,
      recipientId: recipientId || authResult.user!.id,
      releaseMode,
      releaseDate,
      unlockAge,
    });

    // Log moderation decision
    await guardrails.logModerationDecision({
      userId: authResult.user!.id,
      contentType: 'memory',
      action: 'upload',
      result: validation.allowed ? 'allowed' : 'blocked',
      reasons: validation.reasons,
      moderationData: validation.moderation,
    });

    // Block upload if validation failed
    if (!validation.allowed) {
      console.log('🚫 Upload blocked by guardrails:', validation.reasons);
      return c.json({ 
        error: 'Content blocked by safety guardrails',
        reasons: validation.reasons,
        moderation: validation.moderation,
      }, 403);
    }

    console.log('✅ Guardrails passed - proceeding with upload');

    // Generate unique memory ID
    const memoryId = crypto.randomUUID();

    // Upload to GCS
    const gcsResult = await gcsService.uploadFile(
      authResult.user.id,
      memoryId,
      fileBuffer,
      file.name,
      file.type
    );

    // Fallback to Supabase Storage if GCS fails
    let fileUrl = '';
    let filePath = '';
    
    if (gcsResult.success) {
      fileUrl = gcsResult.url!;
      filePath = gcsResult.path!;
      console.log('File uploaded to GCS successfully');
    } else {
      console.log('GCS upload failed, falling back to Supabase Storage:', gcsResult.error);
      
      // Fallback to Supabase Storage
      const fileName = `${authResult.user.id}/${memoryId}-${file.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, fileBuffer, {
          contentType: file.type,
        });

      if (uploadError) {
        console.log('File upload error:', uploadError);
        return c.json({ error: `Failed to upload file: ${uploadError.message}` }, 500);
      }

      // Create signed URL (valid for 1 year)
      const { data: urlData } = await supabase.storage
        .from(BUCKET_NAME)
        .createSignedUrl(fileName, 31536000);
      
      fileUrl = urlData?.signedUrl || '';
      filePath = fileName;
    }

    // AI Enrichment (simulated for prototype)
    const enrichment = {
      aiCaption: '',
      detectedObjects: [] as string[],
      emotionalTone: 'loving',
      ageAppropriate: true,
      suggestedTags: [] as string[],
    };

    // Generate AI caption based on file type and title
    if (file.type.startsWith('image/')) {
      enrichment.aiCaption = `A cherished memory: ${title}`;
      enrichment.detectedObjects = ['family', 'moment'];
      enrichment.suggestedTags = ['family', 'love', 'memories'];
    } else if (file.type.startsWith('video/')) {
      enrichment.aiCaption = `A precious video memory: ${title}`;
      enrichment.suggestedTags = ['video', 'milestone'];
    }

    // Calculate release date based on mode
    let calculatedReleaseDate = new Date().toISOString();
    
    if (releaseMode === 'timed' && releaseDate) {
      calculatedReleaseDate = new Date(releaseDate).toISOString();
    } else if (releaseMode === 'age_unlock' && unlockAge && recipientId) {
      // Calculate date when child reaches unlock age
      const childProfile = await kv.get(`user:${recipientId}`);
      if (childProfile?.dateOfBirth) {
        const birthDate = new Date(childProfile.dateOfBirth);
        const unlockDate = new Date(birthDate);
        unlockDate.setFullYear(birthDate.getFullYear() + parseInt(unlockAge));
        calculatedReleaseDate = unlockDate.toISOString();
      }
    } else if (releaseMode === 'immediate') {
      calculatedReleaseDate = new Date().toISOString();
    }

    const tagArray = tags ? tags.split(',').map(t => t.trim()) : [];

    // Store memory metadata with processing pipeline
    const memory = {
      id: memoryId,
      parentId: authResult.user.id,
      title,
      description: description || '',
      fileUrl,
      filePath,
      fileType: file.type,
      tags: tagArray,
      releaseMode,
      recipientId: recipientId || '',
      unlockAge: unlockAge || null,
      releaseDate: calculatedReleaseDate,
      status: 'safe', // Processing pipeline: uploaded → enriched → moderated → encrypted → safe
      processingStage: 'complete', // uploaded → enriching → moderating → encrypting → complete
      createdAt: new Date().toISOString(),
      deliveredAt: null,
      isReleased: releaseMode === 'immediate',
      metadata: {
        fileSize: file.size,
        originalName: file.name,
      },
      enrichment,
    };

    await kv.set(`memory:${memoryId}`, memory);

    // Add to parent's memories list
    const parentMemories = await kv.get(`parent_memories:${authResult.user.id}`) || [];
    parentMemories.push(memoryId);
    await kv.set(`parent_memories:${authResult.user.id}`, parentMemories);

    // If there's a recipient, add to their timeline
    if (recipientId) {
      const childMemories = await kv.get(`child_memories:${recipientId}`) || [];
      childMemories.push(memoryId);
      await kv.set(`child_memories:${recipientId}`, childMemories);
    }

    // Create delivery schedule
    const scheduleId = crypto.randomUUID();
    await kv.set(`schedule:${scheduleId}`, {
      id: scheduleId,
      memoryId,
      releaseDate: calculatedReleaseDate,
      releaseMode,
      unlockAge: unlockAge || null,
      status: releaseMode === 'immediate' ? 'delivered' : 'scheduled',
      createdAt: new Date().toISOString(),
    });
    await kv.set(`memory_schedule:${memoryId}`, scheduleId);

    // Index in Pinecone for vector search (async, don't block response)
    pineconeService.upsertMemory({
      id: memoryId,
      userId: authResult.user.id,
      title,
      description: description || '',
      tags: tagArray,
      releaseDate: calculatedReleaseDate,
      emotionalTone: enrichment.emotionalTone,
      ageAppropriate: enrichment.ageAppropriate,
    }).catch(err => console.error('Pinecone indexing error:', err));

    return c.json({ success: true, memory, memoryId });
  } catch (error) {
    console.log('Upload memory error:', error);
    return c.json({ error: `Server error during memory upload: ${error}` }, 500);
  }
});

// Get memories for parent
app.get('/make-server-b79fc48d/get-memories', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const memoryIds = await kv.get(`parent_memories:${authResult.user.id}`) || [];
    const memories = [];

    for (const memoryId of memoryIds) {
      const memory = await kv.get(`memory:${memoryId}`);
      if (memory) {
        // Refresh signed URL if needed
        const { data: urlData } = await supabase.storage
          .from(BUCKET_NAME)
          .createSignedUrl(memory.filePath, 31536000);
        
        memory.fileUrl = urlData?.signedUrl || memory.fileUrl;
        memories.push(memory);
      }
    }

    return c.json({ memories });
  } catch (error) {
    console.log('Get memories error:', error);
    return c.json({ error: `Server error getting memories: ${error}` }, 500);
  }
});

// Get memories for child (only released ones)
app.get('/make-server-b79fc48d/get-child-memories', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const memoryIds = await kv.get(`child_memories:${authResult.user.id}`) || [];
    const memories = [];
    const now = new Date();

    for (const memoryId of memoryIds) {
      const memory = await kv.get(`memory:${memoryId}`);
      if (!memory) continue;

      // ============================================
      // GUARDRAILS: AGE-GATING & PRIVACY CHECK
      // ============================================
      
      // Validate age gating with comprehensive guardrails
      const ageGatingResult = await guardrails.validateAgeGating(
        authResult.user!.id,
        memory.releaseMode,
        memory.releaseDate,
        memory.unlockAge
      );

      if (!ageGatingResult.allowed) {
        console.log(`🚫 Memory ${memoryId} blocked by age-gating:`, ageGatingResult.reason);
        continue; // Skip this memory
      }

      // Privacy check - verify child should have access
      const privacyCheck = await guardrails.enforcePrivacy(
        authResult.user!.id,
        memory.parentId,
        authResult.user!.id
      );

      if (!privacyCheck.allowed) {
        console.log(`🚫 Memory ${memoryId} blocked by privacy check:`, privacyCheck.reason);
        continue; // Skip this memory
      }

      // Legacy release logic (for backward compatibility)
      let isReleased = false;
      
      if (memory.releaseMode === 'immediate') {
        isReleased = true;
      } else if (memory.releaseMode === 'timed') {
        const scheduleId = await kv.get(`memory_schedule:${memoryId}`);
        if (scheduleId) {
          const schedule = await kv.get(`schedule:${scheduleId}`);
          if (schedule && new Date(schedule.releaseDate) <= now) {
            isReleased = true;
          }
        }
      } else if (memory.releaseMode === 'age_unlock') {
        // Use guardrails validation result
        isReleased = ageGatingResult.allowed;
      }

      if (isReleased) {
        // Refresh signed URL
        const { data: urlData } = await supabase.storage
          .from(BUCKET_NAME)
          .createSignedUrl(memory.filePath, 31536000);
        
        memory.fileUrl = urlData?.signedUrl || memory.fileUrl;
        memories.push(memory);
      }
    }

    // Additional age-based content filtering
    const filteredMemories = await guardrails.filterContentByAge(
      authResult.user!.id,
      memories
    );

    return c.json({ memories: filteredMemories });
  } catch (error) {
    console.log('Get child memories error:', error);
    return c.json({ error: `Server error getting child memories: ${error}` }, 500);
  }
});

// Get all children for a parent
app.get('/make-server-b79fc48d/get-children', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const userProfile = await kv.get(`user:${authResult.user.id}`);
    if (!userProfile || userProfile.role !== 'parent') {
      return c.json({ error: 'Only parents can view children' }, 403);
    }

    // Get all users and filter children associated with this parent
    const allKeys = await kv.getByPrefix('user:');
    const children = allKeys
      .map(item => item.value)
      .filter(user => user.role === 'child' && user.parentEmail === userProfile.email);

    return c.json({ children });
  } catch (error) {
    console.log('Get children error:', error);
    return c.json({ error: `Server error getting children: ${error}` }, 500);
  }
});

// Parent-initiated child invitation
app.post('/make-server-b79fc48d/invite-child', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const userProfile = await kv.get(`user:${authResult.user.id}`);
    if (!userProfile || userProfile.role !== 'parent') {
      return c.json({ error: 'Only parents can invite children' }, 403);
    }

    const body = await c.req.json();
    const { childName, childEmail, message } = body;

    if (!childName || !childEmail) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    // Check if invitation already exists
    const existingInvitations = await kv.getByPrefix(`parent_invitation:${authResult.user.id}:`);
    const duplicateInvitation = existingInvitations.find(
      inv => inv.value.childEmail === childEmail && inv.value.status === 'pending'
    );

    if (duplicateInvitation) {
      return c.json({ error: 'An invitation has already been sent to this email' }, 400);
    }

    // Create invitation
    const invitationId = crypto.randomUUID();
    const invitation = {
      id: invitationId,
      parentId: authResult.user.id,
      parentEmail: userProfile.email,
      parentName: userProfile.displayName,
      childName,
      childEmail,
      message: message || `Join me on Timeless Love to receive precious memories!`,
      status: 'pending',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
    };

    await kv.set(`parent_invitation:${authResult.user.id}:${invitationId}`, invitation);
    await kv.set(`invitation_by_email:${childEmail}`, invitationId);

    // In a production environment, send actual email here
    console.log(`Invitation email would be sent to ${childEmail} from ${userProfile.displayName}`);
    
    // Store notification for when child signs up
    await kv.set(`child_invitation:${childEmail}`, {
      invitationId,
      parentName: userProfile.displayName,
      parentEmail: userProfile.email,
      message: invitation.message,
    });

    return c.json({ 
      success: true, 
      invitationId,
      message: 'Invitation sent successfully',
    });
  } catch (error) {
    console.log('Invite child error:', error);
    return c.json({ error: `Server error inviting child: ${error}` }, 500);
  }
});

// Get invitations sent by parent
app.get('/make-server-b79fc48d/get-invitations', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const userProfile = await kv.get(`user:${authResult.user.id}`);
    if (!userProfile || userProfile.role !== 'parent') {
      return c.json({ error: 'Only parents can view invitations' }, 403);
    }

    const invitationKeys = await kv.getByPrefix(`parent_invitation:${authResult.user.id}:`);
    const invitations = invitationKeys.map(item => item.value);

    return c.json({ invitations });
  } catch (error) {
    console.log('Get invitations error:', error);
    return c.json({ error: `Server error getting invitations: ${error}` }, 500);
  }
});

// Cancel invitation
app.post('/make-server-b79fc48d/cancel-invitation', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const body = await c.req.json();
    const { invitationId } = body;

    if (!invitationId) {
      return c.json({ error: 'Missing invitation ID' }, 400);
    }

    const invitation = await kv.get(`parent_invitation:${authResult.user.id}:${invitationId}`);
    
    if (!invitation) {
      return c.json({ error: 'Invitation not found' }, 404);
    }

    if (invitation.parentId !== authResult.user.id) {
      return c.json({ error: 'Unauthorized to cancel this invitation' }, 403);
    }

    // Mark as cancelled
    invitation.status = 'cancelled';
    invitation.cancelledAt = new Date().toISOString();
    await kv.set(`parent_invitation:${authResult.user.id}:${invitationId}`, invitation);

    // Clean up child invitation lookup
    await kv.del(`invitation_by_email:${invitation.childEmail}`);
    await kv.del(`child_invitation:${invitation.childEmail}`);

    return c.json({ success: true, message: 'Invitation cancelled' });
  } catch (error) {
    console.log('Cancel invitation error:', error);
    return c.json({ error: `Server error cancelling invitation: ${error}` }, 500);
  }
});

// Stripe: Create checkout session
app.post('/make-server-b79fc48d/create-checkout-session', async (c) => {
  try {
    const body = await c.req.json();
    const { userId, planId, email } = body;

    if (!userId || !planId || !email) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');
    if (!stripeSecretKey) {
      console.error('STRIPE_SECRET_KEY environment variable is not set');
      return c.json({ error: 'Payment system not configured. Please contact support.' }, 500);
    }

    // Plan pricing mapping
    const planPricing: Record<string, { priceId?: string; amount: number; name: string }> = {
      basic: { amount: 500, name: 'Basic Plan' }, // $5.00 in cents
      ai_plus: { amount: 1000, name: 'AI+ Plan' }, // $10.00
      helicopter_parent: { amount: 2000, name: 'Helicopter Parent Plan' }, // $20.00
    };

    const selectedPlan = planPricing[planId];
    if (!selectedPlan) {
      return c.json({ error: 'Invalid plan selected' }, 400);
    }

    // Create Stripe checkout session using Stripe API
    const stripeResponse = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${stripeSecretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        'mode': 'subscription',
        'customer_email': email,
        'line_items[0][price_data][currency]': 'usd',
        'line_items[0][price_data][product_data][name]': selectedPlan.name,
        'line_items[0][price_data][product_data][description]': `Timeless Love - ${selectedPlan.name}`,
        'line_items[0][price_data][recurring][interval]': 'month',
        'line_items[0][price_data][unit_amount]': selectedPlan.amount.toString(),
        'line_items[0][quantity]': '1',
        'success_url': `${c.req.header('origin') || 'http://localhost:3000'}/payment-success?session_id={CHECKOUT_SESSION_ID}&userId=${userId}`,
        'cancel_url': `${c.req.header('origin') || 'http://localhost:3000'}/payment-cancelled`,
        'metadata[userId]': userId,
        'metadata[planId]': planId,
      }).toString(),
    });

    if (!stripeResponse.ok) {
      const errorData = await stripeResponse.text();
      console.error('Stripe API error:', errorData);
      return c.json({ error: 'Failed to create checkout session' }, 500);
    }

    const session = await stripeResponse.json();

    // Store checkout session for later verification
    await kv.set(`checkout_session:${session.id}`, {
      userId,
      planId,
      email,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });

    return c.json({ 
      success: true,
      checkoutUrl: session.url,
      sessionId: session.id,
    });
  } catch (error) {
    console.error('Create checkout session error:', error);
    return c.json({ error: `Server error creating checkout session: ${error}` }, 500);
  }
});

// Stripe: Webhook handler for payment events
app.post('/make-server-b79fc48d/stripe-webhook', async (c) => {
  try {
    const signature = c.req.header('stripe-signature');
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
    
    if (!signature || !webhookSecret) {
      return c.json({ error: 'Missing signature or webhook secret' }, 400);
    }

    const body = await c.req.text();

    // In production, verify webhook signature here
    // For now, we'll parse the event directly
    const event = JSON.parse(body);

    console.log('Received Stripe webhook event:', event.type);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const sessionData = await kv.get(`checkout_session:${session.id}`);

      if (sessionData) {
        // Update user subscription status
        const userProfile = await kv.get(`user:${sessionData.userId}`);
        if (userProfile) {
          userProfile.subscriptionStatus = 'active';
          userProfile.subscriptionId = session.subscription;
          userProfile.planId = sessionData.planId;
          await kv.set(`user:${sessionData.userId}`, userProfile);

          // Update checkout session status
          sessionData.status = 'completed';
          sessionData.completedAt = new Date().toISOString();
          await kv.set(`checkout_session:${session.id}`, sessionData);

          console.log(`Subscription activated for user ${sessionData.userId}`);
        }
      }
    } else if (event.type === 'customer.subscription.deleted') {
      // Handle subscription cancellation
      const subscription = event.data.object;
      console.log('Subscription cancelled:', subscription.id);
      
      // Find user by subscription ID and update status
      const allUsers = await kv.getByPrefix('user:');
      for (const userItem of allUsers) {
        const user = userItem.value;
        if (user.subscriptionId === subscription.id) {
          user.subscriptionStatus = 'cancelled';
          await kv.set(`user:${user.id}`, user);
          console.log(`Subscription cancelled for user ${user.id}`);
          break;
        }
      }
    }

    return c.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook error:', error);
    return c.json({ error: `Webhook processing error: ${error}` }, 500);
  }
});

// Payment success verification
app.get('/make-server-b79fc48d/verify-payment', async (c) => {
  try {
    const sessionId = c.req.query('sessionId');
    const userId = c.req.query('userId');

    if (!sessionId || !userId) {
      return c.json({ error: 'Missing session ID or user ID' }, 400);
    }

    const sessionData = await kv.get(`checkout_session:${sessionId}`);
    const userProfile = await kv.get(`user:${userId}`);

    if (!sessionData || !userProfile) {
      return c.json({ error: 'Session or user not found' }, 404);
    }

    return c.json({
      success: true,
      status: sessionData.status,
      subscriptionStatus: userProfile.subscriptionStatus,
      planId: userProfile.planId,
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    return c.json({ error: `Server error verifying payment: ${error}` }, 500);
  }
});

// Trial signup with payment method collection
app.post('/make-server-b79fc48d/create-trial-signup', async (c) => {
  try {
    const body = await c.req.json();
    const { 
      displayName, 
      email, 
      password, 
      phone, 
      planId,
      numberOfChildren,
      childrenAges,
      intendedUse,
      referralSource
    } = body;

    if (!displayName || !email || !password || !planId) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');
    if (!stripeSecretKey) {
      console.error('STRIPE_SECRET_KEY environment variable is not set');
      return c.json({ error: 'Payment system not configured. Please contact support.' }, 500);
    }

    // Check if user already exists
    const { data: existingUser } = await supabase.auth.admin.listUsers();
    const userExists = existingUser?.users?.some(user => user.email === email);
    
    if (userExists) {
      return c.json({ error: 'An account with this email already exists' }, 400);
    }

    // Create trial user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: {
        display_name: displayName,
        role: 'parent',
        plan_id: planId,
        trial_status: 'active',
      },
      email_confirm: true,
    });

    if (authError) {
      console.log('Trial signup auth error:', authError);
      return c.json({ error: `Failed to create trial account: ${authError.message}` }, 400);
    }

    const userId = authData.user.id;
    const trialStartDate = new Date();
    const trialEndDate = new Date(trialStartDate.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days

    // Store in TRIAL_CLIENT table (using KV store)
    const trialClient = {
      id: userId,
      email,
      displayName,
      phone: phone || '',
      planId,
      status: 'active', // active, inactive, converted, cancelled
      
      // Trial metadata
      trialStartDate: trialStartDate.toISOString(),
      trialEndDate: trialEndDate.toISOString(),
      trialDaysRemaining: 30,
      
      // Feature engineering data
      numberOfChildren: parseInt(numberOfChildren) || 1,
      childrenAges: childrenAges || '',
      intendedUse: intendedUse || '',
      referralSource: referralSource || '',
      
      // Engagement tracking for profiling
      signupDate: trialStartDate.toISOString(),
      lastLoginDate: null,
      loginCount: 0,
      memoriesUploaded: 0,
      memoriesViewed: 0,
      childrenAdded: 0,
      featuresUsed: [],
      aiInteractions: 0,
      
      // Conversion likelihood scoring (to be updated)
      engagementScore: 0,
      featureAdoptionScore: 0,
      conversionLikelihood: 'unknown', // unknown, low, medium, high
      
      // Payment info (will be added after Stripe setup)
      stripeCustomerId: null,
      stripePaymentMethodId: null,
      
      // Timestamps
      createdAt: trialStartDate.toISOString(),
      updatedAt: trialStartDate.toISOString(),
      convertedAt: null,
    };

    await kv.set(`trial_client:${userId}`, trialClient);
    await kv.set(`trial_client_by_email:${email}`, userId);

    // Add to trial clients index
    const trialClientsIndex = await kv.get('trial_clients_index') || [];
    trialClientsIndex.push(userId);
    await kv.set('trial_clients_index', trialClientsIndex);

    // Create Stripe Setup Session for payment method collection
    const stripeResponse = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${stripeSecretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        'mode': 'setup',
        'customer_email': email,
        'success_url': `${c.req.header('origin') || 'http://localhost:3000'}/trial-success?session_id={CHECKOUT_SESSION_ID}&userId=${userId}`,
        'cancel_url': `${c.req.header('origin') || 'http://localhost:3000'}/trial-cancelled`,
        'metadata[userId]': userId,
        'metadata[planId]': planId,
        'metadata[trialClient]': 'true',
      }).toString(),
    });

    if (!stripeResponse.ok) {
      const errorData = await stripeResponse.text();
      console.error('Stripe setup session error:', errorData);
      
      // Still return success since user was created, but log the error
      console.error('Payment setup failed, but trial account created. User can add payment later.');
      return c.json({ 
        success: true,
        userId,
        setupUrl: null,
        message: 'Trial account created. Please contact support to complete payment setup.',
      });
    }

    const session = await stripeResponse.json();

    // Store setup session
    await kv.set(`trial_setup_session:${session.id}`, {
      userId,
      planId,
      email,
      createdAt: new Date().toISOString(),
      status: 'pending',
    });

    // HubSpot: Track trial signup
    const planNames: Record<string, string> = {
      basic: 'Basic',
      ai_plus: 'AI+',
      helicopter_parent: 'Helicopter Parent',
    };
    hubspot.trackTrialSignup(
      email,
      displayName,
      planId,
      parseInt(numberOfChildren) || 1,
      referralSource
    ).catch(err => console.error('HubSpot trial tracking error:', err));

    // Email: Send trial start email
    emailService.sendTrialStartEmail(email, displayName, planNames[planId] || planId).catch(err => 
      console.error('Trial start email error:', err)
    );

    return c.json({ 
      success: true,
      userId,
      setupUrl: session.url,
      trialEndDate: trialEndDate.toISOString(),
    });
  } catch (error) {
    console.error('Trial signup error:', error);
    return c.json({ error: `Server error during trial signup: ${error}` }, 500);
  }
});

// Webhook handler for trial setup completion
app.post('/make-server-b79fc48d/stripe-setup-webhook', async (c) => {
  try {
    const signature = c.req.header('stripe-signature');
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
    
    if (!signature || !webhookSecret) {
      return c.json({ error: 'Missing signature or webhook secret' }, 400);
    }

    const body = await c.req.text();
    const event = JSON.parse(body);

    console.log('Received Stripe setup webhook event:', event.type);

    if (event.type === 'checkout.session.completed' && event.data.object.mode === 'setup') {
      const session = event.data.object;
      const setupData = await kv.get(`trial_setup_session:${session.id}`);

      if (setupData) {
        const trialClient = await kv.get(`trial_client:${setupData.userId}`);
        
        if (trialClient) {
          // Update trial client with Stripe info
          trialClient.stripeCustomerId = session.customer;
          trialClient.stripePaymentMethodId = session.setup_intent;
          trialClient.updatedAt = new Date().toISOString();
          
          await kv.set(`trial_client:${setupData.userId}`, trialClient);

          // Update setup session status
          setupData.status = 'completed';
          setupData.completedAt = new Date().toISOString();
          await kv.set(`trial_setup_session:${session.id}`, setupData);

          console.log(`Payment method added for trial user ${setupData.userId}`);
        }
      }
    }

    return c.json({ received: true });
  } catch (error) {
    console.error('Stripe setup webhook error:', error);
    return c.json({ error: `Webhook processing error: ${error}` }, 500);
  }
});

// Get trial client data
app.get('/make-server-b79fc48d/get-trial-client', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const trialClient = await kv.get(`trial_client:${authResult.user.id}`);
    
    if (!trialClient) {
      return c.json({ error: 'Trial client not found' }, 404);
    }

    // Update trial days remaining
    const now = new Date();
    const endDate = new Date(trialClient.trialEndDate);
    const daysRemaining = Math.max(0, Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    
    trialClient.trialDaysRemaining = daysRemaining;

    // Auto-convert if trial expired
    if (daysRemaining === 0 && trialClient.status === 'active') {
      trialClient.status = 'inactive';
      await kv.set(`trial_client:${authResult.user.id}`, trialClient);
    }

    return c.json({ trialClient });
  } catch (error) {
    console.error('Get trial client error:', error);
    return c.json({ error: `Server error getting trial client: ${error}` }, 500);
  }
});

// Update trial client engagement metrics
app.post('/make-server-b79fc48d/update-trial-engagement', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const body = await c.req.json();
    const { action, metadata } = body; // action: 'login', 'upload_memory', 'view_memory', 'add_child', 'use_ai', etc.

    const trialClient = await kv.get(`trial_client:${authResult.user.id}`);
    
    if (!trialClient) {
      return c.json({ error: 'Trial client not found' }, 404);
    }

    // Update engagement metrics based on action
    switch (action) {
      case 'login':
        trialClient.loginCount += 1;
        trialClient.lastLoginDate = new Date().toISOString();
        break;
      case 'upload_memory':
        trialClient.memoriesUploaded += 1;
        break;
      case 'view_memory':
        trialClient.memoriesViewed += 1;
        break;
      case 'add_child':
        trialClient.childrenAdded += 1;
        break;
      case 'use_ai':
        trialClient.aiInteractions += 1;
        break;
    }

    // Track feature usage
    if (metadata?.feature && !trialClient.featuresUsed.includes(metadata.feature)) {
      trialClient.featuresUsed.push(metadata.feature);
    }

    // Calculate engagement score (0-100)
    const engagementScore = Math.min(100, 
      (trialClient.loginCount * 5) + 
      (trialClient.memoriesUploaded * 10) + 
      (trialClient.childrenAdded * 15) + 
      (trialClient.aiInteractions * 8) +
      (trialClient.featuresUsed.length * 5)
    );

    // Calculate feature adoption score
    const maxFeatures = 10; // Adjust based on your feature set
    const featureAdoptionScore = Math.min(100, (trialClient.featuresUsed.length / maxFeatures) * 100);

    // Update scores
    trialClient.engagementScore = engagementScore;
    trialClient.featureAdoptionScore = featureAdoptionScore;

    // Calculate conversion likelihood
    const combinedScore = (engagementScore + featureAdoptionScore) / 2;
    if (combinedScore >= 70) {
      trialClient.conversionLikelihood = 'high';
    } else if (combinedScore >= 40) {
      trialClient.conversionLikelihood = 'medium';
    } else if (combinedScore >= 15) {
      trialClient.conversionLikelihood = 'low';
    }

    trialClient.updatedAt = new Date().toISOString();
    await kv.set(`trial_client:${authResult.user.id}`, trialClient);

    return c.json({ success: true, trialClient });
  } catch (error) {
    console.error('Update trial engagement error:', error);
    return c.json({ error: `Server error updating engagement: ${error}` }, 500);
  }
});

// Convert trial to paid subscription
app.post('/make-server-b79fc48d/convert-trial', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const trialClient = await kv.get(`trial_client:${authResult.user.id}`);
    
    if (!trialClient) {
      return c.json({ error: 'Trial client not found' }, 404);
    }

    if (trialClient.status === 'converted') {
      return c.json({ error: 'Trial already converted' }, 400);
    }

    // Mark trial as inactive
    trialClient.status = 'inactive';
    trialClient.convertedAt = new Date().toISOString();
    await kv.set(`trial_client:${authResult.user.id}`, trialClient);

    // Create full user account in main table
    const userProfile = {
      id: authResult.user.id,
      email: trialClient.email,
      displayName: trialClient.displayName,
      role: 'parent',
      planId: trialClient.planId,
      subscriptionStatus: 'active',
      subscriptionId: null, // Will be set by Stripe webhook
      phone: trialClient.phone,
      createdAt: trialClient.createdAt,
      convertedFromTrial: true,
      trialData: {
        trialStartDate: trialClient.trialStartDate,
        trialEndDate: trialClient.trialEndDate,
        engagementScore: trialClient.engagementScore,
        featureAdoptionScore: trialClient.featureAdoptionScore,
      },
    };

    await kv.set(`user:${authResult.user.id}`, userProfile);

    console.log(`Trial converted to paid for user ${authResult.user.id}`);

    return c.json({ success: true, message: 'Trial converted successfully' });
  } catch (error) {
    console.error('Convert trial error:', error);
    return c.json({ error: `Server error converting trial: ${error}` }, 500);
  }
});

// ============================================================================
// CRITICAL ACTION ITEMS - Data Maintenance & Cleanup
// ============================================================================

// CRITICAL #1: Delete Memory with Cascading Cleanup
app.delete('/make-server-b79fc48d/delete-memory/:memoryId', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const memoryId = c.req.param('memoryId');
    
    if (!memoryId) {
      return c.json({ error: 'Memory ID is required' }, 400);
    }

    // Get memory record
    const memory = await kv.get(`memory:${memoryId}`);
    
    if (!memory) {
      return c.json({ error: 'Memory not found' }, 404);
    }

    // Verify ownership
    if (memory.parentId !== authResult.user.id) {
      return c.json({ error: 'Unauthorized - you do not own this memory' }, 403);
    }

    console.log(`Deleting memory ${memoryId} for user ${authResult.user.id}`);

    // Step 1: Delete from storage (Supabase Storage or GCS)
    try {
      if (memory.filePath) {
        // Try Supabase Storage first
        const { error: storageError } = await supabase.storage
          .from(BUCKET_NAME)
          .remove([memory.filePath]);
        
        if (storageError) {
          console.warn(`Failed to delete from Supabase storage: ${storageError.message}`);
          // Try GCS if Supabase fails
          const gcsDelete = await gcsService.deleteFile(memory.filePath);
          if (!gcsDelete.success) {
            console.warn(`Failed to delete from GCS: ${gcsDelete.error}`);
          }
        } else {
          console.log(`Deleted file from storage: ${memory.filePath}`);
        }
      }
    } catch (storageError) {
      console.error('Storage deletion error:', storageError);
      // Continue with deletion even if storage fails
    }

    // Step 2: Remove from parent_memories array
    try {
      const parentMemories = await kv.get(`parent_memories:${memory.parentId}`) || [];
      const filteredParentMemories = parentMemories.filter((id: string) => id !== memoryId);
      await kv.set(`parent_memories:${memory.parentId}`, filteredParentMemories);
      console.log(`Removed memory from parent_memories list`);
    } catch (error) {
      console.error('Error removing from parent_memories:', error);
    }

    // Step 3: Remove from child_memories array (if there's a recipient)
    if (memory.recipientId) {
      try {
        const childMemories = await kv.get(`child_memories:${memory.recipientId}`) || [];
        const filteredChildMemories = childMemories.filter((id: string) => id !== memoryId);
        await kv.set(`child_memories:${memory.recipientId}`, filteredChildMemories);
        console.log(`Removed memory from child_memories list`);
      } catch (error) {
        console.error('Error removing from child_memories:', error);
      }
    }

    // Step 4: Delete schedule
    try {
      const scheduleId = await kv.get(`memory_schedule:${memoryId}`);
      if (scheduleId) {
        await kv.del(`schedule:${scheduleId}`);
        await kv.del(`memory_schedule:${memoryId}`);
        console.log(`Deleted schedule ${scheduleId}`);
      }
    } catch (error) {
      console.error('Error deleting schedule:', error);
    }

    // Step 5: Remove from tag indexes (if we implement them later)
    if (memory.tags && memory.tags.length > 0) {
      for (const tag of memory.tags) {
        try {
          const taggedMemories = await kv.get(`tag_index:${tag}`) || [];
          const filteredTagMemories = taggedMemories.filter((id: string) => id !== memoryId);
          if (filteredTagMemories.length > 0) {
            await kv.set(`tag_index:${tag}`, filteredTagMemories);
          } else {
            await kv.del(`tag_index:${tag}`);
          }
        } catch (error) {
          console.error(`Error removing from tag_index:${tag}:`, error);
        }
      }
    }

    // Step 6: Delete memory record
    await kv.del(`memory:${memoryId}`);
    console.log(`Deleted memory record ${memoryId}`);

    // Step 7: Update parent stats (if we implement them later)
    try {
      const parentStats = await kv.get(`parent_stats:${memory.parentId}`);
      if (parentStats) {
        parentStats.totalMemories = Math.max(0, (parentStats.totalMemories || 1) - 1);
        parentStats.updatedAt = new Date().toISOString();
        await kv.set(`parent_stats:${memory.parentId}`, parentStats);
      }
    } catch (error) {
      console.error('Error updating parent stats:', error);
    }

    return c.json({ 
      success: true, 
      message: 'Memory deleted successfully',
      deletedMemoryId: memoryId,
    });
  } catch (error) {
    console.error('Delete memory error:', error);
    return c.json({ error: `Server error deleting memory: ${error}` }, 500);
  }
});

// CRITICAL #2: Cleanup Expired Invitations
app.post('/make-server-b79fc48d/cleanup-expired-invitations', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    // Verify admin or system access (for now, any authenticated user can run cleanup)
    // In production, you'd want to restrict this to admins or run via cron job
    
    const now = new Date();
    let expiredCount = 0;
    let processedCount = 0;

    console.log('Starting invitation cleanup job...');

    // Get all invitations (child-initiated)
    const allInvitations = await kv.getByPrefix('invitation:');
    
    for (const item of allInvitations) {
      const invitation = item.value;
      processedCount++;

      if (invitation.status === 'pending' && invitation.expiresAt) {
        const expiryDate = new Date(invitation.expiresAt);
        
        if (expiryDate < now) {
          // Mark as expired
          invitation.status = 'expired';
          invitation.expiredAt = now.toISOString();
          await kv.set(`invitation:${invitation.id}`, invitation);
          expiredCount++;

          console.log(`Expired invitation ${invitation.id} (child: ${invitation.childName})`);

          // Clean up pending_invitations lookup if it exists
          if (invitation.parentEmail) {
            try {
              const pendingInvitations = await kv.get(`pending_invitations:${invitation.parentEmail}`) || [];
              const filtered = pendingInvitations.filter((id: string) => id !== invitation.id);
              if (filtered.length > 0) {
                await kv.set(`pending_invitations:${invitation.parentEmail}`, filtered);
              } else {
                await kv.del(`pending_invitations:${invitation.parentEmail}`);
              }
            } catch (error) {
              console.error(`Error cleaning pending_invitations for ${invitation.parentEmail}:`, error);
            }
          }
        }
      }
    }

    // Get all parent-initiated invitations
    const allParentInvitations = await kv.getByPrefix('parent_invitation:');
    
    for (const item of allParentInvitations) {
      const invitation = item.value;
      processedCount++;

      if (invitation.status === 'pending' && invitation.expiresAt) {
        const expiryDate = new Date(invitation.expiresAt);
        
        if (expiryDate < now) {
          // Mark as expired
          invitation.status = 'expired';
          invitation.expiredAt = now.toISOString();
          await kv.set(`parent_invitation:${invitation.parentId}:${invitation.id}`, invitation);
          expiredCount++;

          console.log(`Expired parent invitation ${invitation.id} (to: ${invitation.childEmail})`);

          // Clean up lookup indexes
          try {
            await kv.del(`invitation_by_email:${invitation.childEmail}`);
            await kv.del(`child_invitation:${invitation.childEmail}`);
          } catch (error) {
            console.error(`Error cleaning invitation lookups:`, error);
          }
        }
      }
    }

    console.log(`Invitation cleanup complete: ${expiredCount} expired out of ${processedCount} processed`);

    return c.json({ 
      success: true,
      message: 'Invitation cleanup completed',
      processedCount,
      expiredCount,
      timestamp: now.toISOString(),
    });
  } catch (error) {
    console.error('Cleanup expired invitations error:', error);
    return c.json({ error: `Server error during invitation cleanup: ${error}` }, 500);
  }
});

// CRITICAL #3: Refresh Signed URLs for Memories
app.post('/make-server-b79fc48d/refresh-signed-urls', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    // Optional query params for filtering
    const maxAgeMonths = parseInt(c.req.query('maxAgeMonths') || '6'); // Default: refresh URLs older than 6 months
    const userId = c.req.query('userId'); // Optional: refresh for specific user only

    const now = new Date();
    const cutoffDate = new Date(now);
    cutoffDate.setMonth(cutoffDate.getMonth() - maxAgeMonths);

    let refreshedCount = 0;
    let processedCount = 0;
    let failedCount = 0;

    console.log(`Starting URL refresh job (maxAge: ${maxAgeMonths} months, cutoff: ${cutoffDate.toISOString()})...`);

    // Get all memories or just for specific user
    let memoryItems;
    if (userId) {
      const memoryIds = await kv.get(`parent_memories:${userId}`) || [];
      const keys = memoryIds.map((id: string) => `memory:${id}`);
      const values = await kv.mget(keys);
      memoryItems = values.map((value: any, index: number) => ({ 
        key: keys[index], 
        value 
      }));
    } else {
      memoryItems = await kv.getByPrefix('memory:');
    }

    for (const item of memoryItems) {
      const memory = item.value;
      processedCount++;

      // Skip if memory doesn't have a file path
      if (!memory.filePath) {
        continue;
      }

      // Check if URL needs refresh (based on creation date or last update)
      const memoryDate = new Date(memory.createdAt);
      const needsRefresh = memoryDate < cutoffDate;

      if (!needsRefresh && c.req.query('force') !== 'true') {
        continue;
      }

      try {
        // Try to refresh from Supabase Storage
        const { data: urlData, error: urlError } = await supabase.storage
          .from(BUCKET_NAME)
          .createSignedUrl(memory.filePath, 31536000); // 1 year validity

        if (urlError) {
          console.warn(`Failed to refresh URL for memory ${memory.id}: ${urlError.message}`);
          
          // Try GCS as fallback
          const gcsUrl = await gcsService.getSignedUrl(memory.filePath);
          if (gcsUrl.success && gcsUrl.url) {
            memory.fileUrl = gcsUrl.url;
            memory.urlRefreshedAt = now.toISOString();
            await kv.set(`memory:${memory.id}`, memory);
            refreshedCount++;
            console.log(`Refreshed URL via GCS for memory ${memory.id}`);
          } else {
            failedCount++;
            console.error(`Failed to refresh URL for memory ${memory.id}`);
          }
        } else if (urlData?.signedUrl) {
          memory.fileUrl = urlData.signedUrl;
          memory.urlRefreshedAt = now.toISOString();
          await kv.set(`memory:${memory.id}`, memory);
          refreshedCount++;
          console.log(`Refreshed URL for memory ${memory.id}`);
        }
      } catch (error) {
        failedCount++;
        console.error(`Error refreshing URL for memory ${memory.id}:`, error);
      }

      // Add small delay to avoid rate limiting (every 50 records)
      if (processedCount % 50 === 0) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    console.log(`URL refresh complete: ${refreshedCount} refreshed, ${failedCount} failed out of ${processedCount} processed`);

    return c.json({ 
      success: true,
      message: 'URL refresh completed',
      processedCount,
      refreshedCount,
      failedCount,
      cutoffDate: cutoffDate.toISOString(),
      timestamp: now.toISOString(),
    });
  } catch (error) {
    console.error('Refresh signed URLs error:', error);
    return c.json({ error: `Server error during URL refresh: ${error}` }, 500);
  }
});

// BONUS: Unlink Child from Parent
app.post('/make-server-b79fc48d/unlink-child', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const body = await c.req.json();
    const { childId } = body;

    if (!childId) {
      return c.json({ error: 'Child ID is required' }, 400);
    }

    // Verify user is a parent
    const parentProfile = await kv.get(`user:${authResult.user.id}`);
    if (!parentProfile || parentProfile.role !== 'parent') {
      return c.json({ error: 'Only parents can unlink children' }, 403);
    }

    // Get child profile
    const childProfile = await kv.get(`user:${childId}`);
    if (!childProfile) {
      return c.json({ error: 'Child not found' }, 404);
    }

    // Verify this child belongs to this parent
    if (childProfile.parentId !== authResult.user.id) {
      return c.json({ error: 'This child does not belong to you' }, 403);
    }

    console.log(`Unlinking child ${childId} from parent ${authResult.user.id}`);

    // Remove child from parent_children array
    const parentChildren = await kv.get(`parent_children:${authResult.user.id}`) || [];
    const filteredChildren = parentChildren.filter((id: string) => id !== childId);
    await kv.set(`parent_children:${authResult.user.id}`, filteredChildren);

    // Update child profile
    childProfile.parentId = null;
    childProfile.status = 'pending_parent';
    childProfile.unlinkedAt = new Date().toISOString();
    await kv.set(`user:${childId}`, childProfile);

    // Note: Memories remain accessible to the child
    // If you want to remove access, you'd need to clear child_memories array
    // For now, we preserve the memories

    console.log(`Child ${childProfile.displayName} unlinked from parent ${parentProfile.displayName}`);

    return c.json({ 
      success: true,
      message: 'Child unlinked successfully',
      childId,
      childName: childProfile.displayName,
    });
  } catch (error) {
    console.error('Unlink child error:', error);
    return c.json({ error: `Server error unlinking child: ${error}` }, 500);
  }
});

// ============================================
// MOMENTS ENDPOINTS
// ============================================

// Get moments for user (parent sees all, child sees only released)
app.get('/make-server-b79fc48d/get-moments', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const user = authResult.user!;
    
    // Get user role
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || !profileData) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    // Mock data for now - will be replaced with MongoDB/Pinecone integration
    const mockMoments = [
      {
        id: '1',
        type: 'virtue',
        content: 'Always be kind to others, even when it\'s hard. Kindness is a superpower that makes the world better.',
        title: 'The Power of Kindness',
        createdBy: user.id,
        createdByName: profileData.role === 'parent' ? 'You' : 'Mom',
        createdAt: new Date().toISOString(),
        isReleased: true,
        tags: ['kindness', 'virtue'],
        similarity: 0.85,
      },
      {
        id: '2',
        type: 'value',
        content: 'Family comes first, always. No matter what happens, we stick together and support each other.',
        title: 'Family First',
        createdBy: user.id,
        createdByName: profileData.role === 'parent' ? 'You' : 'Dad',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        isReleased: true,
        tags: ['family', 'values'],
        similarity: 0,
      },
      {
        id: '3',
        type: 'text',
        content: 'Today you took your first steps! I\'m so proud of you. Remember this moment - you\'ve always been brave enough to try new things.',
        title: 'First Steps',
        createdBy: user.id,
        createdByName: profileData.role === 'parent' ? 'You' : 'Mom',
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        isReleased: true,
        tags: ['milestone', 'childhood'],
        similarity: 0,
      },
    ];

    return c.json({ moments: mockMoments });
  } catch (error) {
    console.error('Error in getMoments:', error);
    return c.json({ error: 'Internal server error while fetching moments' }, 500);
  }
});

// Create a new moment
app.post('/make-server-b79fc48d/create-moment', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const user = authResult.user!;
    
    // Get user profile
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profileData) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    // Only parents can create moments
    if (profileData.role !== 'parent') {
      return c.json({ error: 'Only parents can create moments' }, 403);
    }

    const body = await c.req.json();
    const { type, content, title, releaseDate, tags, childId } = body;

    if (!content || !type) {
      return c.json({ error: 'Content and type are required' }, 400);
    }

    // ============================================
    // GUARDRAILS: CONTENT MODERATION
    // ============================================
    console.log('🛡️ Running guardrails for moment creation...');

    // Validate text content
    const textModeration = await guardrails.moderateTextContent(
      `${title || ''}\n${content}`
    );

    // Log moderation decision
    await guardrails.logModerationDecision({
      userId: user.id,
      contentType: 'moment',
      action: 'upload',
      result: textModeration.safe ? 'allowed' : 'blocked',
      reasons: textModeration.safe ? [] : [textModeration.reason || 'Content flagged'],
      moderationData: textModeration,
    });

    // Block if content is inappropriate
    if (!textModeration.safe) {
      console.log('🚫 Moment creation blocked by guardrails:', textModeration.reason);
      return c.json({ 
        error: 'Content blocked by safety guardrails',
        reason: textModeration.reason,
        suggestions: textModeration.suggestions,
        categories: textModeration.categories,
      }, 403);
    }

    console.log('✅ Guardrails passed - creating moment');

    // Create moment (mock for now)
    const newMoment = {
      id: Date.now().toString(),
      type,
      content,
      title: title || null,
      releaseDate: releaseDate || null,
      isReleased: !releaseDate || new Date(releaseDate) <= new Date(),
      tags: tags || [],
      createdBy: user.id,
      createdByName: profileData.display_name || profileData.email || 'You',
      createdAt: new Date().toISOString(),
      similarity: 0,
    };

    return c.json({ moment: newMoment }, 201);
  } catch (error) {
    console.error('Error in createMoment:', error);
    return c.json({ error: 'Internal server error while creating moment' }, 500);
  }
});

// Chat with AI about moments
app.post('/make-server-b79fc48d/chat-moments', async (c) => {
  const authResult = await verifyUser(c.req.raw);
  if (authResult.error) {
    return c.json({ error: authResult.error }, authResult.status);
  }

  try {
    const body = await c.req.json();
    const { message, context } = body;

    if (!message) {
      return c.json({ error: 'Message is required' }, 400);
    }

    const userRole = context?.userRole || 'parent';

    // Simple mock responses for now
    let response = '';
    
    if (userRole === 'parent') {
      if (message.toLowerCase().includes('virtue') || message.toLowerCase().includes('value')) {
        response = "That's a beautiful idea! Here are some virtues you could share:\n\n" +
          "✨ **Kindness**: 'Always be kind to others, even when it's hard. Kindness is a superpower that makes the world better.'\n\n" +
          "💪 **Courage**: 'Courage isn't the absence of fear - it's choosing to act despite being afraid.'\n\n" +
          "🙏 **Gratitude**: 'Be grateful for what you have. Gratitude transforms ordinary days into blessings.'\n\n" +
          "Would you like help writing a specific moment about any of these?";
      } else if (message.toLowerCase().includes('help') || message.toLowerCase().includes('suggest')) {
        response = "I'd love to help you create a meaningful moment! Here are some ideas:\n\n" +
          "📝 **Family Values**: Share an important value and why it matters to your family\n" +
          "📸 **Memory with Story**: Upload a photo and tell the story behind it\n" +
          "💡 **Life Lesson**: Share wisdom you've learned that you want to pass on\n" +
          "🎯 **Future Message**: Write something for your child to read when they're older\n\n" +
          "What type of moment would you like to create?";
      } else {
        response = "That sounds like a wonderful moment to share! When creating moments, consider:\n\n" +
          "• **Be specific**: Share concrete examples and stories\n" +
          "• **Be genuine**: Write from your heart\n" +
          "• **Be timeless**: Focus on values that will matter years from now\n" +
          "• **Add context**: Explain why this moment or message is important\n\n" +
          "Would you like me to help you refine your message?";
      }
    } else {
      if (message.toLowerCase().includes('brave') || message.toLowerCase().includes('courage')) {
        response = "Your parents have shared some beautiful thoughts about bravery! 💪\n\n" +
          "Being brave doesn't mean you're never scared - it means you do important things even when you feel afraid. " +
          "Your parents want you to know that you have courage inside you, and they believe in you!\n\n" +
          "Would you like to see more moments about being brave?";
      } else {
        response = "That's a great question! 🌟\n\n" +
          "Your parents created these moments because they love you very much and want to share important things with you. " +
          "Each moment is like a treasure - a piece of their love and wisdom just for you.\n\n" +
          "Is there something specific you'd like to know about any of your moments?";
      }
    }

    return c.json({ response });
  } catch (error) {
    console.error('Error in chatMoments:', error);
    return c.json({ error: 'Internal server error in chat' }, 500);
  }
});

// Health check endpoint for monitoring
app.get('/make-server-b79fc48d/health', async (c) => {
  return c.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

Deno.serve(app.fetch);