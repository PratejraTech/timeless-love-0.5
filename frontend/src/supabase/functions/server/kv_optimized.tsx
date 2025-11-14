/**
 * Optimized KV Store Helper Functions
 * 
 * This file provides optimized data access patterns for the Timeless Love KV store.
 * It includes denormalization, efficient indexing, and helper functions to improve performance.
 */

import * as kv from './kv_store.tsx';

// ============================================================================
// OPTIMIZED DATA PATTERNS
// ============================================================================

/**
 * Parent Stats (Denormalized for Dashboard Performance)
 * Key: parent_stats:{parentId}
 * 
 * Instead of counting memories/children every time, we maintain aggregated stats
 */
export interface ParentStats {
  userId: string;
  totalMemories: number;
  totalChildren: number;
  storageUsedBytes: number;
  lastMemoryUpload: string | null;
  lastLogin: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Initialize parent stats on signup
 */
export async function initializeParentStats(userId: string): Promise<void> {
  const stats: ParentStats = {
    userId,
    totalMemories: 0,
    totalChildren: 0,
    storageUsedBytes: 0,
    lastMemoryUpload: null,
    lastLogin: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  await kv.set(`parent_stats:${userId}`, stats);
}

/**
 * Update parent stats efficiently
 */
export async function updateParentStats(
  userId: string,
  updates: Partial<ParentStats>
): Promise<void> {
  const stats = await kv.get(`parent_stats:${userId}`) || await getOrCreateParentStats(userId);
  
  Object.assign(stats, updates, {
    updatedAt: new Date().toISOString(),
  });
  
  await kv.set(`parent_stats:${userId}`, stats);
}

/**
 * Get or create parent stats
 */
export async function getOrCreateParentStats(userId: string): Promise<ParentStats> {
  let stats = await kv.get(`parent_stats:${userId}`);
  
  if (!stats) {
    await initializeParentStats(userId);
    stats = await kv.get(`parent_stats:${userId}`);
  }
  
  return stats;
}

// ============================================================================
// MEMORY TAG INDEX (For Efficient Search)
// ============================================================================

/**
 * Add memory to tag indexes
 * Key: tag_index:{tag} → [memoryId1, memoryId2, ...]
 */
export async function indexMemoryTags(memoryId: string, tags: string[]): Promise<void> {
  for (const tag of tags) {
    const normalizedTag = tag.toLowerCase().trim();
    const taggedMemories = await kv.get(`tag_index:${normalizedTag}`) || [];
    
    if (!taggedMemories.includes(memoryId)) {
      taggedMemories.push(memoryId);
      await kv.set(`tag_index:${normalizedTag}`, taggedMemories);
    }
  }
}

/**
 * Remove memory from tag indexes
 */
export async function removeMemoryFromTagIndexes(memoryId: string, tags: string[]): Promise<void> {
  for (const tag of tags) {
    const normalizedTag = tag.toLowerCase().trim();
    const taggedMemories = await kv.get(`tag_index:${normalizedTag}`) || [];
    const filtered = taggedMemories.filter((id: string) => id !== memoryId);
    
    if (filtered.length > 0) {
      await kv.set(`tag_index:${normalizedTag}`, filtered);
    } else {
      await kv.del(`tag_index:${normalizedTag}`);
    }
  }
}

/**
 * Search memories by tag
 */
export async function searchMemoriesByTag(tag: string): Promise<string[]> {
  const normalizedTag = tag.toLowerCase().trim();
  return await kv.get(`tag_index:${normalizedTag}`) || [];
}

// ============================================================================
// TIME-BASED SHARDING (For Large Collections)
// ============================================================================

/**
 * Get month key for sharding (YYYY-MM format)
 */
function getMonthKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Add memory to sharded collection
 * Key: parent_memories:{parentId}:{YYYY-MM} → [memoryId1, ...]
 */
export async function addMemoryToShardedCollection(
  parentId: string,
  memoryId: string,
  createdAt: Date = new Date()
): Promise<void> {
  const monthKey = getMonthKey(createdAt);
  const shardKey = `parent_memories:${parentId}:${monthKey}`;
  
  const memories = await kv.get(shardKey) || [];
  if (!memories.includes(memoryId)) {
    memories.push(memoryId);
    await kv.set(shardKey, memories);
  }
  
  // Also maintain index of months
  const indexKey = `parent_memories_index:${parentId}`;
  const months = await kv.get(indexKey) || [];
  if (!months.includes(monthKey)) {
    months.push(monthKey);
    months.sort().reverse(); // Most recent first
    await kv.set(indexKey, months);
  }
  
  // Also maintain legacy flat array for backward compatibility
  const flatMemories = await kv.get(`parent_memories:${parentId}`) || [];
  if (!flatMemories.includes(memoryId)) {
    flatMemories.push(memoryId);
    await kv.set(`parent_memories:${parentId}`, flatMemories);
  }
}

/**
 * Get memories for parent (with optional month filter)
 */
export async function getParentMemories(
  parentId: string,
  month?: string // Optional YYYY-MM format
): Promise<string[]> {
  if (month) {
    return await kv.get(`parent_memories:${parentId}:${month}`) || [];
  }
  
  // Get all months
  const months = await kv.get(`parent_memories_index:${parentId}`) || [];
  
  if (months.length === 0) {
    // Fallback to legacy flat array
    return await kv.get(`parent_memories:${parentId}`) || [];
  }
  
  // Get memories from all shards
  const allMemories: string[] = [];
  for (const monthKey of months) {
    const monthMemories = await kv.get(`parent_memories:${parentId}:${monthKey}`) || [];
    allMemories.push(...monthMemories);
  }
  
  return allMemories;
}

/**
 * Get recent memories for parent (last N months)
 */
export async function getRecentParentMemories(
  parentId: string,
  monthsBack: number = 3
): Promise<string[]> {
  const months = await kv.get(`parent_memories_index:${parentId}`) || [];
  const recentMonths = months.slice(0, monthsBack);
  
  const allMemories: string[] = [];
  for (const monthKey of recentMonths) {
    const monthMemories = await kv.get(`parent_memories:${parentId}:${monthKey}`) || [];
    allMemories.push(...monthMemories);
  }
  
  return allMemories;
}

// ============================================================================
// SCHEDULED MEMORIES INDEX (For Delivery System)
// ============================================================================

/**
 * Add memory to scheduled delivery index
 * Key: scheduled_memories:{YYYY-MM-DD} → [memoryId1, ...]
 */
export async function indexScheduledMemory(memoryId: string, releaseDate: string): Promise<void> {
  const date = new Date(releaseDate);
  const dateKey = date.toISOString().split('T')[0]; // YYYY-MM-DD
  
  const scheduled = await kv.get(`scheduled_memories:${dateKey}`) || [];
  if (!scheduled.includes(memoryId)) {
    scheduled.push(memoryId);
    await kv.set(`scheduled_memories:${dateKey}`, scheduled);
  }
}

/**
 * Get memories scheduled for delivery on a specific date
 */
export async function getScheduledMemoriesForDate(date: Date = new Date()): Promise<string[]> {
  const dateKey = date.toISOString().split('T')[0];
  return await kv.get(`scheduled_memories:${dateKey}`) || [];
}

/**
 * Remove memory from scheduled index
 */
export async function removeFromScheduledIndex(memoryId: string, releaseDate: string): Promise<void> {
  const date = new Date(releaseDate);
  const dateKey = date.toISOString().split('T')[0];
  
  const scheduled = await kv.get(`scheduled_memories:${dateKey}`) || [];
  const filtered = scheduled.filter((id: string) => id !== memoryId);
  
  if (filtered.length > 0) {
    await kv.set(`scheduled_memories:${dateKey}`, filtered);
  } else {
    await kv.del(`scheduled_memories:${dateKey}`);
  }
}

// ============================================================================
// TRIALS EXPIRING INDEX (For Reminder Emails)
// ============================================================================

/**
 * Add trial to expiration index
 * Key: trials_expiring:{YYYY-MM-DD} → [userId1, ...]
 */
export async function indexTrialExpiration(userId: string, trialEndDate: string): Promise<void> {
  const date = new Date(trialEndDate);
  const dateKey = date.toISOString().split('T')[0];
  
  const expiring = await kv.get(`trials_expiring:${dateKey}`) || [];
  if (!expiring.includes(userId)) {
    expiring.push(userId);
    await kv.set(`trials_expiring:${dateKey}`, expiring);
  }
}

/**
 * Get trials expiring on a specific date
 */
export async function getTrialsExpiringOnDate(date: Date = new Date()): Promise<string[]> {
  const dateKey = date.toISOString().split('T')[0];
  return await kv.get(`trials_expiring:${dateKey}`) || [];
}

/**
 * Get trials expiring in N days
 */
export async function getTrialsExpiringInDays(days: number): Promise<string[]> {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return await getTrialsExpiringOnDate(date);
}

// ============================================================================
// ACTIVITY TRACKING (For Engagement Scoring)
// ============================================================================

export interface ActivityEvent {
  userId: string;
  eventType: string;
  eventData?: any;
  timestamp: string;
}

/**
 * Track user activity
 * Key: user_activity:{userId}:{YYYY-MM-DD} → [event1, event2, ...]
 */
export async function trackActivity(
  userId: string,
  eventType: string,
  eventData?: any
): Promise<void> {
  const now = new Date();
  const dateKey = now.toISOString().split('T')[0];
  
  const event: ActivityEvent = {
    userId,
    eventType,
    eventData,
    timestamp: now.toISOString(),
  };
  
  const activities = await kv.get(`user_activity:${userId}:${dateKey}`) || [];
  activities.push(event);
  await kv.set(`user_activity:${userId}:${dateKey}`, activities);
  
  // Limit to 100 events per day to prevent unbounded growth
  if (activities.length > 100) {
    activities.shift(); // Remove oldest
    await kv.set(`user_activity:${userId}:${dateKey}`, activities);
  }
}

/**
 * Get user activity for a date range
 */
export async function getUserActivity(
  userId: string,
  startDate: Date,
  endDate: Date
): Promise<ActivityEvent[]> {
  const activities: ActivityEvent[] = [];
  const currentDate = new Date(startDate);
  
  while (currentDate <= endDate) {
    const dateKey = currentDate.toISOString().split('T')[0];
    const dayActivities = await kv.get(`user_activity:${userId}:${dateKey}`) || [];
    activities.push(...dayActivities);
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return activities;
}

// ============================================================================
// CONSOLIDATED INVITATION HELPERS
// ============================================================================

/**
 * Create invitation with proper indexing
 */
export async function createInvitation(invitation: any): Promise<void> {
  // Store main invitation record
  await kv.set(`invitation:${invitation.id}`, invitation);
  
  // Index by parent email (for child-initiated invitations)
  if (invitation.parentEmail) {
    const pending = await kv.get(`pending_invitations:${invitation.parentEmail}`) || [];
    if (!pending.includes(invitation.id)) {
      pending.push(invitation.id);
      await kv.set(`pending_invitations:${invitation.parentEmail}`, pending);
    }
  }
  
  // Index by child email (for parent-initiated invitations)
  if (invitation.childEmail) {
    await kv.set(`invitation_by_email:${invitation.childEmail}`, invitation.id);
  }
}

/**
 * Get all invitations for an email (both parent and child)
 */
export async function getInvitationsForEmail(email: string): Promise<any[]> {
  const invitations: any[] = [];
  
  // Get child-initiated invitations (where this email is parent)
  const pendingIds = await kv.get(`pending_invitations:${email}`) || [];
  for (const id of pendingIds) {
    const inv = await kv.get(`invitation:${id}`);
    if (inv) invitations.push(inv);
  }
  
  // Get parent-initiated invitations (where this email is child)
  const invitationId = await kv.get(`invitation_by_email:${email}`);
  if (invitationId) {
    const inv = await kv.get(`invitation:${invitationId}`);
    if (inv) invitations.push(inv);
  }
  
  return invitations;
}

// ============================================================================
// BATCH OPERATIONS (For Performance)
// ============================================================================

/**
 * Get multiple memories efficiently
 */
export async function getMemoriesBatch(memoryIds: string[]): Promise<any[]> {
  if (memoryIds.length === 0) return [];
  
  const keys = memoryIds.map(id => `memory:${id}`);
  return await kv.mget(keys);
}

/**
 * Get multiple users efficiently
 */
export async function getUsersBatch(userIds: string[]): Promise<any[]> {
  if (userIds.length === 0) return [];
  
  const keys = userIds.map(id => `user:${id}`);
  return await kv.mget(keys);
}

// ============================================================================
// CACHE HELPERS (In-Memory Cache for Hot Data)
// ============================================================================

// Simple in-memory cache (resets on server restart)
const cache = new Map<string, { value: any; expiry: number }>();

/**
 * Get with cache
 */
export async function getCached<T>(
  key: string,
  ttlSeconds: number = 300
): Promise<T | null> {
  const cached = cache.get(key);
  
  if (cached && cached.expiry > Date.now()) {
    return cached.value;
  }
  
  const value = await kv.get(key);
  
  if (value) {
    cache.set(key, {
      value,
      expiry: Date.now() + (ttlSeconds * 1000),
    });
  }
  
  return value;
}

/**
 * Invalidate cache
 */
export function invalidateCache(key: string): void {
  cache.delete(key);
}

/**
 * Clear all cache
 */
export function clearCache(): void {
  cache.clear();
}

// ============================================================================
// EXPORT ALL HELPERS
// ============================================================================

export const optimizedKV = {
  // Parent stats
  initializeParentStats,
  updateParentStats,
  getOrCreateParentStats,
  
  // Tag indexing
  indexMemoryTags,
  removeMemoryFromTagIndexes,
  searchMemoriesByTag,
  
  // Time-based sharding
  addMemoryToShardedCollection,
  getParentMemories,
  getRecentParentMemories,
  
  // Scheduled memories
  indexScheduledMemory,
  getScheduledMemoriesForDate,
  removeFromScheduledIndex,
  
  // Trial expiration
  indexTrialExpiration,
  getTrialsExpiringOnDate,
  getTrialsExpiringInDays,
  
  // Activity tracking
  trackActivity,
  getUserActivity,
  
  // Invitations
  createInvitation,
  getInvitationsForEmail,
  
  // Batch operations
  getMemoriesBatch,
  getUsersBatch,
  
  // Caching
  getCached,
  invalidateCache,
  clearCache,
};
