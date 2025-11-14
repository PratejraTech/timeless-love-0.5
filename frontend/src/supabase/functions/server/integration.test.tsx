import { assertEquals, assertExists, assert } from 'https://deno.land/std@0.192.0/testing/asserts.ts';

// Integration tests that combine GCS and KV operations
// These simulate real-world workflows

// Mock Services
class MockKVStore {
  private store = new Map<string, any>();
  
  async get(key: string): Promise<any> {
    return this.store.get(key) || null;
  }
  
  async set(key: string, value: any): Promise<void> {
    this.store.set(key, JSON.parse(JSON.stringify(value)));
  }
  
  async del(key: string): Promise<void> {
    this.store.delete(key);
  }
  
  async getByPrefix(prefix: string): Promise<Array<{ key: string; value: any }>> {
    const results: Array<{ key: string; value: any }> = [];
    for (const [key, value] of this.store.entries()) {
      if (key.startsWith(prefix)) {
        results.push({ key, value: JSON.parse(JSON.stringify(value)) });
      }
    }
    return results;
  }
  
  clear() {
    this.store.clear();
  }
}

class MockGCSService {
  private mockFiles = new Map<string, { buffer: ArrayBuffer; metadata: any }>();
  
  async uploadFile(
    userId: string,
    memoryId: string,
    fileBuffer: ArrayBuffer,
    fileName: string,
    contentType: string
  ) {
    if (!fileBuffer || fileBuffer.byteLength === 0) {
      return { success: false, error: 'Empty file buffer' };
    }
    
    const path = `users/${userId}/memories/${memoryId}/${fileName}`;
    this.mockFiles.set(path, { 
      buffer: fileBuffer, 
      metadata: { contentType, size: fileBuffer.byteLength }
    });
    
    return {
      success: true,
      url: `https://storage.googleapis.com/test-bucket/${path}`,
      path,
    };
  }
  
  async downloadFile(userId: string, memoryId: string, fileName: string) {
    const path = `users/${userId}/memories/${memoryId}/${fileName}`;
    const file = this.mockFiles.get(path);
    
    if (!file) {
      return { success: false, error: 'File not found' };
    }
    
    return { success: true, buffer: file.buffer, metadata: file.metadata };
  }
  
  clear() {
    this.mockFiles.clear();
  }
}

// Integration Tests

Deno.test('Integration - Complete Memory Upload Flow', async () => {
  const kv = new MockKVStore();
  const gcs = new MockGCSService();
  
  const parentId = 'parent-123';
  const memoryId = 'memory-456';
  const childId = 'child-789';
  
  // Step 1: Create parent user
  await kv.set(`user:${parentId}`, {
    id: parentId,
    email: 'parent@example.com',
    displayName: 'Parent User',
    role: 'parent',
    planId: 'ai_plus',
  });
  
  // Step 2: Create child user
  await kv.set(`user:${childId}`, {
    id: childId,
    displayName: 'Child User',
    role: 'child',
    parentId,
  });
  
  // Step 3: Link child to parent
  await kv.set(`parent_children:${parentId}`, [childId]);
  
  // Step 4: Upload file to GCS
  const encoder = new TextEncoder();
  const fileBuffer = encoder.encode('Beautiful family photo data').buffer;
  
  const uploadResult = await gcs.uploadFile(
    parentId,
    memoryId,
    fileBuffer,
    'family-photo.jpg',
    'image/jpeg'
  );
  
  assertEquals(uploadResult.success, true);
  assertExists(uploadResult.url);
  
  // Step 5: Store memory metadata in KV
  const memory = {
    id: memoryId,
    parentId,
    recipientId: childId,
    title: 'First Day of Kindergarten',
    description: 'You were so brave!',
    fileUrl: uploadResult.url,
    filePath: uploadResult.path,
    fileType: 'image/jpeg',
    releaseMode: 'age_unlock',
    unlockAge: 18,
    status: 'safe',
    createdAt: new Date().toISOString(),
  };
  
  await kv.set(`memory:${memoryId}`, memory);
  
  // Step 6: Add to parent's memories list
  const parentMemories = [memoryId];
  await kv.set(`parent_memories:${parentId}`, parentMemories);
  
  // Step 7: Add to child's memories list
  const childMemories = [memoryId];
  await kv.set(`child_memories:${childId}`, childMemories);
  
  // Verification
  const retrievedMemory = await kv.get(`memory:${memoryId}`);
  assertEquals(retrievedMemory.title, 'First Day of Kindergarten');
  assertEquals(retrievedMemory.unlockAge, 18);
  
  const parentMemoryList = await kv.get(`parent_memories:${parentId}`);
  assertEquals(parentMemoryList.length, 1);
  
  const childMemoryList = await kv.get(`child_memories:${childId}`);
  assertEquals(childMemoryList.length, 1);
  
  // Verify file can be downloaded
  const downloadResult = await gcs.downloadFile(parentId, memoryId, 'family-photo.jpg');
  assertEquals(downloadResult.success, true);
  
  kv.clear();
  gcs.clear();
});

Deno.test('Integration - Trial User Journey', async () => {
  const kv = new MockKVStore();
  const gcs = new MockGCSService();
  
  const userId = 'trial-user-123';
  
  // Step 1: Create trial user
  const trialClient = {
    id: userId,
    email: 'trial@example.com',
    displayName: 'Trial User',
    planId: 'ai_plus',
    status: 'active',
    trialStartDate: new Date().toISOString(),
    trialEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    numberOfChildren: 2,
    childrenAges: '5, 8',
    intendedUse: 'Birthday messages',
    referralSource: 'Google',
    loginCount: 0,
    memoriesUploaded: 0,
    aiInteractions: 0,
    engagementScore: 0,
    featureAdoptionScore: 0,
    featuresUsed: [],
  };
  
  await kv.set(`trial_client:${userId}`, trialClient);
  
  // Step 2: User logs in
  const client = await kv.get(`trial_client:${userId}`);
  client.loginCount += 1;
  client.lastLoginDate = new Date().toISOString();
  await kv.set(`trial_client:${userId}`, client);
  
  // Step 3: User uploads a memory
  const memoryId = 'trial-memory-1';
  const encoder = new TextEncoder();
  const fileBuffer = encoder.encode('Trial memory photo').buffer;
  
  const uploadResult = await gcs.uploadFile(
    userId,
    memoryId,
    fileBuffer,
    'first-memory.jpg',
    'image/jpeg'
  );
  
  assertEquals(uploadResult.success, true);
  
  // Update engagement
  client.memoriesUploaded += 1;
  if (!client.featuresUsed.includes('upload_memory')) {
    client.featuresUsed.push('upload_memory');
  }
  await kv.set(`trial_client:${userId}`, client);
  
  // Step 4: User interacts with AI
  client.aiInteractions += 2;
  if (!client.featuresUsed.includes('ai_caption')) {
    client.featuresUsed.push('ai_caption');
  }
  await kv.set(`trial_client:${userId}`, client);
  
  // Step 5: Calculate engagement score
  const updatedClient = await kv.get(`trial_client:${userId}`);
  updatedClient.engagementScore = 
    (updatedClient.loginCount * 5) + 
    (updatedClient.memoriesUploaded * 10) + 
    (updatedClient.aiInteractions * 8) +
    (updatedClient.featuresUsed.length * 5);
  
  await kv.set(`trial_client:${userId}`, updatedClient);
  
  // Verification
  const finalClient = await kv.get(`trial_client:${userId}`);
  assertEquals(finalClient.loginCount, 1);
  assertEquals(finalClient.memoriesUploaded, 1);
  assertEquals(finalClient.aiInteractions, 2);
  assertEquals(finalClient.featuresUsed.length, 2);
  assertEquals(finalClient.engagementScore, 31); // (1*5) + (1*10) + (2*8) + (2*5)
  
  kv.clear();
  gcs.clear();
});

Deno.test('Integration - Child Account Creation with Parent Linking', async () => {
  const kv = new MockKVStore();
  
  const parentEmail = 'parent@example.com';
  const parentId = 'parent-123';
  const childId = 'child-456';
  
  // Step 1: Parent already exists
  await kv.set(`user:${parentId}`, {
    id: parentId,
    email: parentEmail,
    displayName: 'Parent User',
    role: 'parent',
  });
  
  // Step 2: Child signs up with parent's email
  const childProfile = {
    id: childId,
    displayName: 'Child User',
    role: 'child',
    dateOfBirth: '2010-05-15',
    parentEmail,
    parentId,
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  
  await kv.set(`user:${childId}`, childProfile);
  
  // Step 3: Link child to parent
  const parentChildren = [childId];
  await kv.set(`parent_children:${parentId}`, parentChildren);
  
  // Step 4: Create notification for parent
  await kv.set(`parent_notification:${parentEmail}:${Date.now()}`, {
    type: 'child_joined',
    childName: 'Child User',
    childId,
    message: 'Child User has created an account and is now connected to you!',
    createdAt: new Date().toISOString(),
  });
  
  // Verification
  const child = await kv.get(`user:${childId}`);
  assertEquals(child.status, 'active');
  assertEquals(child.parentId, parentId);
  
  const linkedChildren = await kv.get(`parent_children:${parentId}`);
  assertEquals(linkedChildren.length, 1);
  assertEquals(linkedChildren[0], childId);
  
  kv.clear();
});

Deno.test('Integration - Pending Child Invitation Flow', async () => {
  const kv = new MockKVStore();
  
  const parentEmail = 'parent@example.com';
  const childId = 'child-789';
  const invitationId = 'inv-123';
  
  // Step 1: Child signs up but parent doesn't exist yet
  const childProfile = {
    id: childId,
    displayName: 'Child User',
    role: 'child',
    parentEmail,
    status: 'pending_parent',
    createdAt: new Date().toISOString(),
  };
  
  await kv.set(`user:${childId}`, childProfile);
  
  // Step 2: Create invitation for parent
  const invitation = {
    id: invitationId,
    parentEmail,
    childId,
    childName: 'Child User',
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  
  await kv.set(`invitation:${invitationId}`, invitation);
  
  // Step 3: Add to pending invitations list
  const pendingInvitations = [invitationId];
  await kv.set(`pending_invitations:${parentEmail}`, pendingInvitations);
  
  // Step 4: Parent signs up later
  const parentId = 'parent-456';
  await kv.set(`user:${parentId}`, {
    id: parentId,
    email: parentEmail,
    displayName: 'Parent User',
    role: 'parent',
  });
  
  // Step 5: Process pending invitations
  const pendingInvitationList = await kv.get(`pending_invitations:${parentEmail}`);
  
  for (const invId of pendingInvitationList) {
    const inv = await kv.get(`invitation:${invId}`);
    
    if (inv && inv.status === 'pending') {
      // Update child status
      const child = await kv.get(`user:${inv.childId}`);
      child.status = 'active';
      child.parentId = parentId;
      await kv.set(`user:${inv.childId}`, child);
      
      // Link to parent
      const parentChildren = await kv.get(`parent_children:${parentId}`) || [];
      parentChildren.push(inv.childId);
      await kv.set(`parent_children:${parentId}`, parentChildren);
      
      // Update invitation
      inv.status = 'accepted';
      inv.acceptedAt = new Date().toISOString();
      await kv.set(`invitation:${invId}`, inv);
    }
  }
  
  // Clear pending invitations
  await kv.del(`pending_invitations:${parentEmail}`);
  
  // Verification
  const activatedChild = await kv.get(`user:${childId}`);
  assertEquals(activatedChild.status, 'active');
  assertEquals(activatedChild.parentId, parentId);
  
  const parentChildren = await kv.get(`parent_children:${parentId}`);
  assertEquals(parentChildren.length, 1);
  assertEquals(parentChildren[0], childId);
  
  const acceptedInvitation = await kv.get(`invitation:${invitationId}`);
  assertEquals(acceptedInvitation.status, 'accepted');
  
  kv.clear();
});

Deno.test('Integration - Multiple Memories for Multiple Children', async () => {
  const kv = new MockKVStore();
  const gcs = new MockGCSService();
  
  const parentId = 'parent-123';
  const child1Id = 'child-1';
  const child2Id = 'child-2';
  
  // Setup: Create parent and children
  await kv.set(`user:${parentId}`, {
    id: parentId,
    email: 'parent@example.com',
    displayName: 'Parent',
    role: 'parent',
  });
  
  await kv.set(`user:${child1Id}`, {
    id: child1Id,
    displayName: 'Child One',
    role: 'child',
    parentId,
  });
  
  await kv.set(`user:${child2Id}`, {
    id: child2Id,
    displayName: 'Child Two',
    role: 'child',
    parentId,
  });
  
  await kv.set(`parent_children:${parentId}`, [child1Id, child2Id]);
  
  // Upload memories for each child
  const encoder = new TextEncoder();
  const memories = [];
  
  // Memory for child 1
  const memory1Id = 'mem-1';
  const file1 = encoder.encode('Photo for child 1').buffer;
  const upload1 = await gcs.uploadFile(parentId, memory1Id, file1, 'photo1.jpg', 'image/jpeg');
  
  const memory1 = {
    id: memory1Id,
    parentId,
    recipientId: child1Id,
    title: 'For Child One',
    fileUrl: upload1.url,
    releaseMode: 'immediate',
  };
  
  await kv.set(`memory:${memory1Id}`, memory1);
  memories.push(memory1Id);
  
  // Memory for child 2
  const memory2Id = 'mem-2';
  const file2 = encoder.encode('Photo for child 2').buffer;
  const upload2 = await gcs.uploadFile(parentId, memory2Id, file2, 'photo2.jpg', 'image/jpeg');
  
  const memory2 = {
    id: memory2Id,
    parentId,
    recipientId: child2Id,
    title: 'For Child Two',
    fileUrl: upload2.url,
    releaseMode: 'immediate',
  };
  
  await kv.set(`memory:${memory2Id}`, memory2);
  memories.push(memory2Id);
  
  // Update parent's memories
  await kv.set(`parent_memories:${parentId}`, memories);
  
  // Update children's memories
  await kv.set(`child_memories:${child1Id}`, [memory1Id]);
  await kv.set(`child_memories:${child2Id}`, [memory2Id]);
  
  // Verification
  const parentMemories = await kv.get(`parent_memories:${parentId}`);
  assertEquals(parentMemories.length, 2);
  
  const child1Memories = await kv.get(`child_memories:${child1Id}`);
  assertEquals(child1Memories.length, 1);
  assertEquals(child1Memories[0], memory1Id);
  
  const child2Memories = await kv.get(`child_memories:${child2Id}`);
  assertEquals(child2Memories.length, 1);
  assertEquals(child2Memories[0], memory2Id);
  
  kv.clear();
  gcs.clear();
});

Deno.test('Integration - Trial Conversion Flow', async () => {
  const kv = new MockKVStore();
  const userId = 'trial-user-999';
  
  // Step 1: Create active trial
  const trialClient = {
    id: userId,
    email: 'convert@example.com',
    displayName: 'Converting User',
    planId: 'ai_plus',
    status: 'active',
    trialStartDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    trialEndDate: new Date().toISOString(),
    engagementScore: 85,
    featureAdoptionScore: 70,
    conversionLikelihood: 'high',
  };
  
  await kv.set(`trial_client:${userId}`, trialClient);
  
  // Step 2: Convert to paid
  trialClient.status = 'inactive';
  trialClient.convertedAt = new Date().toISOString();
  await kv.set(`trial_client:${userId}`, trialClient);
  
  // Step 3: Create full user account
  const userProfile = {
    id: userId,
    email: trialClient.email,
    displayName: trialClient.displayName,
    role: 'parent',
    planId: trialClient.planId,
    subscriptionStatus: 'active',
    convertedFromTrial: true,
    trialData: {
      trialStartDate: trialClient.trialStartDate,
      trialEndDate: trialClient.trialEndDate,
      engagementScore: trialClient.engagementScore,
    },
  };
  
  await kv.set(`user:${userId}`, userProfile);
  
  // Verification
  const convertedTrial = await kv.get(`trial_client:${userId}`);
  assertEquals(convertedTrial.status, 'inactive');
  assertExists(convertedTrial.convertedAt);
  
  const user = await kv.get(`user:${userId}`);
  assertEquals(user.subscriptionStatus, 'active');
  assertEquals(user.convertedFromTrial, true);
  assertEquals(user.trialData.engagementScore, 85);
  
  kv.clear();
});

console.log('✅ All Integration tests defined');
