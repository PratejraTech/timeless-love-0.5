import { assertEquals, assertExists, assert } from 'https://deno.land/std@0.192.0/testing/asserts.ts';

// Mock KV Store for testing
class MockKVStore {
  private store = new Map<string, any>();

  async get(key: string): Promise<any> {
    return this.store.get(key) || null;
  }

  async set(key: string, value: any): Promise<void> {
    this.store.set(key, JSON.parse(JSON.stringify(value))); // Deep copy
  }

  async del(key: string): Promise<void> {
    this.store.delete(key);
  }

  async mget(keys: string[]): Promise<any[]> {
    return keys.map(key => this.store.get(key) || null);
  }

  async mset(entries: Array<[string, any]>): Promise<void> {
    entries.forEach(([key, value]) => {
      this.store.set(key, JSON.parse(JSON.stringify(value)));
    });
  }

  async mdel(keys: string[]): Promise<void> {
    keys.forEach(key => this.store.delete(key));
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

  // Test helpers
  clear() {
    this.store.clear();
  }

  size() {
    return this.store.size;
  }

  has(key: string) {
    return this.store.has(key);
  }
}

// Tests
Deno.test('KV Store - Set and Get', async () => {
  const kv = new MockKVStore();
  
  await kv.set('test-key', { name: 'John', age: 30 });
  const result = await kv.get('test-key');
  
  assertEquals(result.name, 'John');
  assertEquals(result.age, 30);
});

Deno.test('KV Store - Get Non-existent Key', async () => {
  const kv = new MockKVStore();
  
  const result = await kv.get('non-existent');
  
  assertEquals(result, null);
});

Deno.test('KV Store - Delete Key', async () => {
  const kv = new MockKVStore();
  
  await kv.set('test-key', { data: 'value' });
  assertEquals(kv.has('test-key'), true);
  
  await kv.del('test-key');
  assertEquals(kv.has('test-key'), false);
  
  const result = await kv.get('test-key');
  assertEquals(result, null);
});

Deno.test('KV Store - Multiple Get (mget)', async () => {
  const kv = new MockKVStore();
  
  await kv.set('key1', { value: 1 });
  await kv.set('key2', { value: 2 });
  await kv.set('key3', { value: 3 });
  
  const results = await kv.mget(['key1', 'key2', 'key3', 'non-existent']);
  
  assertEquals(results.length, 4);
  assertEquals(results[0].value, 1);
  assertEquals(results[1].value, 2);
  assertEquals(results[2].value, 3);
  assertEquals(results[3], null);
});

Deno.test('KV Store - Multiple Set (mset)', async () => {
  const kv = new MockKVStore();
  
  await kv.mset([
    ['user:1', { name: 'Alice', role: 'parent' }],
    ['user:2', { name: 'Bob', role: 'parent' }],
    ['user:3', { name: 'Charlie', role: 'child' }],
  ]);
  
  assertEquals(kv.size(), 3);
  
  const alice = await kv.get('user:1');
  assertEquals(alice.name, 'Alice');
  
  const bob = await kv.get('user:2');
  assertEquals(bob.name, 'Bob');
});

Deno.test('KV Store - Multiple Delete (mdel)', async () => {
  const kv = new MockKVStore();
  
  await kv.mset([
    ['key1', { value: 1 }],
    ['key2', { value: 2 }],
    ['key3', { value: 3 }],
  ]);
  
  assertEquals(kv.size(), 3);
  
  await kv.mdel(['key1', 'key3']);
  
  assertEquals(kv.size(), 1);
  assertEquals(kv.has('key2'), true);
  assertEquals(kv.has('key1'), false);
  assertEquals(kv.has('key3'), false);
});

Deno.test('KV Store - Get by Prefix', async () => {
  const kv = new MockKVStore();
  
  await kv.set('user:1', { name: 'Alice' });
  await kv.set('user:2', { name: 'Bob' });
  await kv.set('user:3', { name: 'Charlie' });
  await kv.set('memory:1', { title: 'Birthday' });
  await kv.set('memory:2', { title: 'Graduation' });
  
  const users = await kv.getByPrefix('user:');
  assertEquals(users.length, 3);
  
  const memories = await kv.getByPrefix('memory:');
  assertEquals(memories.length, 2);
  
  // Verify results contain correct data
  const userNames = users.map(u => u.value.name).sort();
  assertEquals(userNames, ['Alice', 'Bob', 'Charlie']);
});

Deno.test('KV Store - User Profile Operations', async () => {
  const kv = new MockKVStore();
  const userId = 'test-user-123';
  
  // Create user profile
  const userProfile = {
    id: userId,
    email: 'test@example.com',
    displayName: 'Test User',
    role: 'parent',
    planId: 'ai_plus',
    subscriptionStatus: 'active',
    createdAt: new Date().toISOString(),
  };
  
  await kv.set(`user:${userId}`, userProfile);
  
  // Retrieve and verify
  const retrieved = await kv.get(`user:${userId}`);
  assertEquals(retrieved.email, 'test@example.com');
  assertEquals(retrieved.role, 'parent');
  assertEquals(retrieved.planId, 'ai_plus');
});

Deno.test('KV Store - Memory Operations', async () => {
  const kv = new MockKVStore();
  const memoryId = 'memory-123';
  const parentId = 'parent-456';
  
  // Create memory
  const memory = {
    id: memoryId,
    parentId,
    title: 'First Day of School',
    description: 'Such a special day!',
    fileUrl: 'https://example.com/photo.jpg',
    releaseMode: 'age_unlock',
    unlockAge: 18,
    createdAt: new Date().toISOString(),
  };
  
  await kv.set(`memory:${memoryId}`, memory);
  
  // Add to parent's memories
  const parentMemories = [memoryId];
  await kv.set(`parent_memories:${parentId}`, parentMemories);
  
  // Retrieve and verify
  const retrievedMemory = await kv.get(`memory:${memoryId}`);
  assertEquals(retrievedMemory.title, 'First Day of School');
  assertEquals(retrievedMemory.unlockAge, 18);
  
  const retrievedParentMemories = await kv.get(`parent_memories:${parentId}`);
  assertEquals(retrievedParentMemories.length, 1);
  assertEquals(retrievedParentMemories[0], memoryId);
});

Deno.test('KV Store - Trial Client Operations', async () => {
  const kv = new MockKVStore();
  const userId = 'trial-user-789';
  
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
    engagementScore: 0,
    featureAdoptionScore: 0,
  };
  
  await kv.set(`trial_client:${userId}`, trialClient);
  
  // Retrieve and verify
  const retrieved = await kv.get(`trial_client:${userId}`);
  assertEquals(retrieved.status, 'active');
  assertEquals(retrieved.numberOfChildren, 2);
  assertEquals(retrieved.childrenAges, '5, 8');
});

Deno.test('KV Store - Parent-Child Linking', async () => {
  const kv = new MockKVStore();
  const parentId = 'parent-123';
  const child1Id = 'child-456';
  const child2Id = 'child-789';
  
  // Create parent
  await kv.set(`user:${parentId}`, {
    id: parentId,
    email: 'parent@example.com',
    displayName: 'Parent User',
    role: 'parent',
  });
  
  // Create children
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
  
  // Link children to parent
  await kv.set(`parent_children:${parentId}`, [child1Id, child2Id]);
  
  // Verify relationships
  const children = await kv.get(`parent_children:${parentId}`);
  assertEquals(children.length, 2);
  
  const child1 = await kv.get(`user:${child1Id}`);
  assertEquals(child1.parentId, parentId);
});

Deno.test('KV Store - Data Isolation Between Users', async () => {
  const kv = new MockKVStore();
  
  // Create multiple users
  await kv.set('user:1', { name: 'User 1', memories: [] });
  await kv.set('user:2', { name: 'User 2', memories: [] });
  
  // Create memories for each user
  await kv.set('parent_memories:1', ['mem-1', 'mem-2']);
  await kv.set('parent_memories:2', ['mem-3', 'mem-4']);
  
  // Verify isolation
  const user1Memories = await kv.get('parent_memories:1');
  const user2Memories = await kv.get('parent_memories:2');
  
  assertEquals(user1Memories.length, 2);
  assertEquals(user2Memories.length, 2);
  assert(!user1Memories.includes('mem-3'));
  assert(!user2Memories.includes('mem-1'));
});

Deno.test('KV Store - Complex Query with Prefix', async () => {
  const kv = new MockKVStore();
  
  // Create multiple trial clients
  await kv.mset([
    ['trial_client:1', { status: 'active', engagementScore: 85 }],
    ['trial_client:2', { status: 'active', engagementScore: 45 }],
    ['trial_client:3', { status: 'inactive', engagementScore: 90 }],
    ['trial_client:4', { status: 'active', engagementScore: 70 }],
    ['user:5', { status: 'active' }], // Not a trial client
  ]);
  
  const allTrialClients = await kv.getByPrefix('trial_client:');
  assertEquals(allTrialClients.length, 4);
  
  // Filter active trials with high engagement
  const highEngagementActive = allTrialClients.filter(
    tc => tc.value.status === 'active' && tc.value.engagementScore > 60
  );
  
  assertEquals(highEngagementActive.length, 2);
});

Deno.test('KV Store - Update Engagement Metrics', async () => {
  const kv = new MockKVStore();
  const userId = 'trial-user-123';
  
  // Initial trial client
  const trialClient = {
    id: userId,
    loginCount: 0,
    memoriesUploaded: 0,
    aiInteractions: 0,
    engagementScore: 0,
  };
  
  await kv.set(`trial_client:${userId}`, trialClient);
  
  // Simulate user activity
  const client = await kv.get(`trial_client:${userId}`);
  client.loginCount += 1;
  client.memoriesUploaded += 2;
  client.aiInteractions += 3;
  client.engagementScore = (client.loginCount * 5) + (client.memoriesUploaded * 10) + (client.aiInteractions * 8);
  await kv.set(`trial_client:${userId}`, client);
  
  // Verify updates
  const updated = await kv.get(`trial_client:${userId}`);
  assertEquals(updated.loginCount, 1);
  assertEquals(updated.memoriesUploaded, 2);
  assertEquals(updated.aiInteractions, 3);
  assertEquals(updated.engagementScore, 49); // (1*5) + (2*10) + (3*8)
});

Deno.test('KV Store - Invitation System', async () => {
  const kv = new MockKVStore();
  const parentEmail = 'parent@example.com';
  const childId = 'child-123';
  const invitationId = 'inv-456';
  
  // Create invitation
  const invitation = {
    id: invitationId,
    parentEmail,
    childId,
    childName: 'Little One',
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  
  await kv.set(`invitation:${invitationId}`, invitation);
  
  // Add to pending invitations list
  const pendingInvitations = [invitationId];
  await kv.set(`pending_invitations:${parentEmail}`, pendingInvitations);
  
  // Retrieve and verify
  const retrievedInvitation = await kv.get(`invitation:${invitationId}`);
  assertEquals(retrievedInvitation.status, 'pending');
  
  const pendingList = await kv.get(`pending_invitations:${parentEmail}`);
  assertEquals(pendingList.length, 1);
  assertEquals(pendingList[0], invitationId);
  
  // Accept invitation
  retrievedInvitation.status = 'accepted';
  await kv.set(`invitation:${invitationId}`, retrievedInvitation);
  
  const accepted = await kv.get(`invitation:${invitationId}`);
  assertEquals(accepted.status, 'accepted');
});

console.log('✅ All KV Store tests defined');
