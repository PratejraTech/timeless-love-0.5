/**
 * KV to SQL Data Transformation Utility
 * 
 * This script helps migrate data from the KV store to a relational SQL database.
 * 
 * WARNING: This is for REFERENCE/EXTERNAL USE ONLY
 * Cannot be executed in Figma Make environment
 * 
 * Usage (External Environment):
 * 1. Export data from KV store using this script
 * 2. Apply SQL migration (001_initial_schema.sql)
 * 3. Import transformed data using this script
 */

import * as kv from '../supabase/functions/server/kv_store.tsx';
import { createClient } from 'jsr:@supabase/supabase-js@2.49.8';

// ============================================================================
// CONFIGURATION
// ============================================================================

interface MigrationConfig {
  supabaseUrl: string;
  supabaseServiceKey: string;
  batchSize: number;
  dryRun: boolean;
}

// ============================================================================
// DATA EXPORT FROM KV STORE
// ============================================================================

export class KVDataExporter {
  /**
   * Export all users (parents and children)
   */
  async exportUsers(): Promise<any[]> {
    console.log('Exporting users from KV store...');
    const userRecords = await kv.getByPrefix('user:');
    console.log(`Found ${userRecords.length} users`);
    return userRecords.map(record => record.value);
  }

  /**
   * Export all trial clients
   */
  async exportTrialClients(): Promise<any[]> {
    console.log('Exporting trial clients from KV store...');
    const trialRecords = await kv.getByPrefix('trial_client:');
    console.log(`Found ${trialRecords.length} trial clients`);
    return trialRecords.map(record => record.value);
  }

  /**
   * Export all memories
   */
  async exportMemories(): Promise<any[]> {
    console.log('Exporting memories from KV store...');
    const memoryRecords = await kv.getByPrefix('memory:');
    console.log(`Found ${memoryRecords.length} memories`);
    return memoryRecords.map(record => record.value);
  }

  /**
   * Export all schedules
   */
  async exportSchedules(): Promise<any[]> {
    console.log('Exporting schedules from KV store...');
    const scheduleRecords = await kv.getByPrefix('schedule:');
    console.log(`Found ${scheduleRecords.length} schedules`);
    return scheduleRecords.map(record => record.value);
  }

  /**
   * Export all invitations
   */
  async exportInvitations(): Promise<any[]> {
    console.log('Exporting invitations from KV store...');
    
    const invitations: any[] = [];
    
    // Child-initiated invitations
    const childInvitations = await kv.getByPrefix('invitation:');
    for (const record of childInvitations) {
      invitations.push({
        ...record.value,
        invitation_type: 'child_to_parent',
      });
    }
    
    // Parent-initiated invitations
    const parentInvitations = await kv.getByPrefix('parent_invitation:');
    for (const record of parentInvitations) {
      invitations.push({
        ...record.value,
        invitation_type: 'parent_to_child',
      });
    }
    
    console.log(`Found ${invitations.length} invitations`);
    return invitations;
  }

  /**
   * Export all stripe sessions
   */
  async exportStripeSessions(): Promise<any[]> {
    console.log('Exporting Stripe sessions from KV store...');
    
    const sessions: any[] = [];
    
    // Checkout sessions
    const checkoutSessions = await kv.getByPrefix('checkout_session:');
    for (const record of checkoutSessions) {
      sessions.push({
        ...record.value,
        session_id: record.key.replace('checkout_session:', ''),
        session_type: 'checkout',
      });
    }
    
    // Trial setup sessions
    const setupSessions = await kv.getByPrefix('trial_setup_session:');
    for (const record of setupSessions) {
      sessions.push({
        ...record.value,
        session_id: record.key.replace('trial_setup_session:', ''),
        session_type: 'trial_setup',
      });
    }
    
    console.log(`Found ${sessions.length} Stripe sessions`);
    return sessions;
  }

  /**
   * Export all data
   */
  async exportAll() {
    return {
      users: await this.exportUsers(),
      trialClients: await this.exportTrialClients(),
      memories: await this.exportMemories(),
      schedules: await this.exportSchedules(),
      invitations: await this.exportInvitations(),
      stripeSessions: await this.exportStripeSessions(),
    };
  }
}

// ============================================================================
// DATA TRANSFORMATION (KV → SQL)
// ============================================================================

export class DataTransformer {
  /**
   * Transform user record from KV format to SQL format
   */
  transformUser(kvUser: any): any {
    return {
      id: kvUser.id,
      email: kvUser.email || null,
      display_name: kvUser.displayName,
      role: kvUser.role,
      
      // Parent fields
      plan_id: kvUser.planId || null,
      subscription_status: kvUser.subscriptionStatus || null,
      subscription_id: kvUser.subscriptionId || null,
      stripe_customer_id: kvUser.stripeCustomerId || null,
      phone: kvUser.phone || null,
      
      // Child fields
      date_of_birth: kvUser.dateOfBirth || null,
      favorite_color: kvUser.favoriteColor || null,
      pet_name: kvUser.petName || null,
      parent_id: kvUser.parentId || null,
      
      // Trial data
      converted_from_trial: kvUser.convertedFromTrial || false,
      trial_start_date: kvUser.trialData?.trialStartDate || null,
      trial_end_date: kvUser.trialData?.trialEndDate || null,
      
      // Metadata
      status: kvUser.status || 'active',
      created_at: kvUser.createdAt,
      last_login_at: kvUser.lastLoginAt || null,
    };
  }

  /**
   * Transform trial client record
   */
  transformTrialClient(kvTrial: any): any {
    return {
      id: kvTrial.id,
      email: kvTrial.email,
      display_name: kvTrial.displayName,
      phone: kvTrial.phone || null,
      plan_id: kvTrial.planId,
      
      // Trial metadata
      trial_start_date: kvTrial.trialStartDate,
      trial_end_date: kvTrial.trialEndDate,
      status: kvTrial.status || 'active',
      
      // Feature engineering
      number_of_children: kvTrial.numberOfChildren || 0,
      children_ages: kvTrial.childrenAges || null,
      intended_use: kvTrial.intendedUse || null,
      referral_source: kvTrial.referralSource || null,
      
      // Engagement tracking
      signup_date: kvTrial.signupDate || kvTrial.createdAt,
      last_login_date: kvTrial.lastLoginDate || null,
      login_count: kvTrial.loginCount || 0,
      memories_uploaded: kvTrial.memoriesUploaded || 0,
      memories_viewed: kvTrial.memoriesViewed || 0,
      children_added: kvTrial.childrenAdded || 0,
      features_used: JSON.stringify(kvTrial.featuresUsed || []),
      ai_interactions: kvTrial.aiInteractions || 0,
      
      // Conversion scoring
      engagement_score: kvTrial.engagementScore || 0,
      feature_adoption_score: kvTrial.featureAdoptionScore || 0,
      conversion_likelihood: kvTrial.conversionLikelihood || 'unknown',
      
      // Payment info
      stripe_customer_id: kvTrial.stripeCustomerId || null,
      stripe_payment_method_id: kvTrial.stripePaymentMethodId || null,
      
      // Timestamps
      created_at: kvTrial.createdAt,
      updated_at: kvTrial.updatedAt || kvTrial.createdAt,
      converted_at: kvTrial.convertedAt || null,
    };
  }

  /**
   * Transform memory record
   */
  transformMemory(kvMemory: any): any {
    return {
      id: kvMemory.id,
      parent_id: kvMemory.parentId,
      recipient_id: kvMemory.recipientId || null,
      
      // Content
      title: kvMemory.title,
      description: kvMemory.description || null,
      file_url: kvMemory.fileUrl,
      file_path: kvMemory.filePath,
      file_type: kvMemory.fileType || null,
      file_size_bytes: kvMemory.metadata?.fileSize || null,
      
      // Release configuration
      release_mode: kvMemory.releaseMode,
      release_date: kvMemory.releaseDate || null,
      unlock_age: kvMemory.unlockAge || null,
      
      // Status
      status: kvMemory.status || 'safe',
      processing_stage: kvMemory.processingStage || 'complete',
      is_released: kvMemory.isReleased || false,
      delivered_at: kvMemory.deliveredAt || null,
      
      // AI Enrichment
      enrichment: JSON.stringify(kvMemory.enrichment || {}),
      
      // Metadata
      original_file_name: kvMemory.metadata?.originalName || null,
      
      // Timestamps
      created_at: kvMemory.createdAt,
      url_refreshed_at: kvMemory.urlRefreshedAt || null,
    };
  }

  /**
   * Transform schedule record
   */
  transformSchedule(kvSchedule: any): any {
    return {
      id: kvSchedule.id,
      memory_id: kvSchedule.memoryId,
      release_date: kvSchedule.releaseDate,
      release_mode: kvSchedule.releaseMode,
      unlock_age: kvSchedule.unlockAge || null,
      status: kvSchedule.status || 'scheduled',
      created_at: kvSchedule.createdAt,
    };
  }

  /**
   * Transform invitation record
   */
  transformInvitation(kvInvitation: any): any {
    return {
      id: kvInvitation.id,
      invitation_type: kvInvitation.invitation_type,
      
      // Parent info
      parent_id: kvInvitation.parentId || null,
      parent_email: kvInvitation.parentEmail,
      parent_name: kvInvitation.parentName || null,
      
      // Child info
      child_id: kvInvitation.childId || null,
      child_email: kvInvitation.childEmail || null,
      child_name: kvInvitation.childName,
      
      // Details
      message: kvInvitation.message || null,
      status: kvInvitation.status || 'pending',
      
      // Timestamps
      created_at: kvInvitation.createdAt,
      accepted_at: kvInvitation.acceptedAt || null,
      cancelled_at: kvInvitation.cancelledAt || null,
      expires_at: kvInvitation.expiresAt,
    };
  }

  /**
   * Transform Stripe session record
   */
  transformStripeSession(kvSession: any): any {
    return {
      session_id: kvSession.session_id,
      user_id: kvSession.userId,
      session_type: kvSession.session_type,
      plan_id: kvSession.planId || null,
      email: kvSession.email,
      status: kvSession.status || 'pending',
      created_at: kvSession.createdAt,
      completed_at: kvSession.completedAt || null,
    };
  }

  /**
   * Extract tags from memories
   */
  extractTags(memories: any[]): { tags: any[]; memoryTags: any[] } {
    const tagMap = new Map<string, string>(); // normalized_name -> id
    const memoryTags: any[] = [];
    
    for (const memory of memories) {
      if (memory.tags && Array.isArray(memory.tags)) {
        for (const tagName of memory.tags) {
          const normalized = tagName.toLowerCase().trim();
          
          if (!tagMap.has(normalized)) {
            const tagId = crypto.randomUUID();
            tagMap.set(normalized, tagId);
          }
          
          memoryTags.push({
            memory_id: memory.id,
            tag_id: tagMap.get(normalized),
          });
        }
      }
    }
    
    const tags = Array.from(tagMap.entries()).map(([normalized, id]) => ({
      id,
      name: normalized.charAt(0).toUpperCase() + normalized.slice(1),
      normalized_name: normalized,
      usage_count: memoryTags.filter(mt => mt.tag_id === id).length,
    }));
    
    return { tags, memoryTags };
  }
}

// ============================================================================
// SQL DATA IMPORTER
// ============================================================================

export class SQLDataImporter {
  private supabase: any;
  private batchSize: number;
  private dryRun: boolean;

  constructor(config: MigrationConfig) {
    this.supabase = createClient(
      config.supabaseUrl,
      config.supabaseServiceKey
    );
    this.batchSize = config.batchSize;
    this.dryRun = config.dryRun;
  }

  /**
   * Import data in batches
   */
  private async importBatch(tableName: string, records: any[]): Promise<void> {
    if (this.dryRun) {
      console.log(`[DRY RUN] Would import ${records.length} records to ${tableName}`);
      return;
    }

    const batches = [];
    for (let i = 0; i < records.length; i += this.batchSize) {
      batches.push(records.slice(i, i + this.batchSize));
    }

    console.log(`Importing ${records.length} records to ${tableName} in ${batches.length} batches...`);

    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      const { error } = await this.supabase
        .from(tableName)
        .insert(batch);

      if (error) {
        console.error(`Error importing batch ${i + 1}/${batches.length} to ${tableName}:`, error);
        throw error;
      }

      console.log(`Imported batch ${i + 1}/${batches.length} to ${tableName}`);
    }

    console.log(`✓ Successfully imported ${records.length} records to ${tableName}`);
  }

  /**
   * Import all transformed data
   */
  async importAll(transformedData: any): Promise<void> {
    console.log('Starting SQL data import...');

    // Import in order to respect foreign key constraints
    await this.importBatch('users', transformedData.users);
    await this.importBatch('trial_clients', transformedData.trialClients);
    await this.importBatch('memories', transformedData.memories);
    await this.importBatch('tags', transformedData.tags);
    await this.importBatch('memory_tags', transformedData.memoryTags);
    await this.importBatch('schedules', transformedData.schedules);
    await this.importBatch('invitations', transformedData.invitations);
    await this.importBatch('stripe_sessions', transformedData.stripeSessions);

    console.log('✓ Data import complete!');
  }
}

// ============================================================================
// MIGRATION ORCHESTRATOR
// ============================================================================

export class MigrationOrchestrator {
  private exporter: KVDataExporter;
  private transformer: DataTransformer;
  private importer: SQLDataImporter;

  constructor(config: MigrationConfig) {
    this.exporter = new KVDataExporter();
    this.transformer = new DataTransformer();
    this.importer = new SQLDataImporter(config);
  }

  /**
   * Run complete migration
   */
  async migrate(): Promise<void> {
    console.log('========================================');
    console.log('KV to SQL Migration Started');
    console.log('========================================\n');

    try {
      // Step 1: Export data from KV store
      console.log('STEP 1: Exporting data from KV store...');
      const kvData = await this.exporter.exportAll();
      console.log('✓ Export complete\n');

      // Step 2: Transform data
      console.log('STEP 2: Transforming data...');
      const transformedData = {
        users: kvData.users.map(u => this.transformer.transformUser(u)),
        trialClients: kvData.trialClients.map(tc => this.transformer.transformTrialClient(tc)),
        memories: kvData.memories.map(m => this.transformer.transformMemory(m)),
        schedules: kvData.schedules.map(s => this.transformer.transformSchedule(s)),
        invitations: kvData.invitations.map(i => this.transformer.transformInvitation(i)),
        stripeSessions: kvData.stripeSessions.map(s => this.transformer.transformStripeSession(s)),
        ...this.transformer.extractTags(kvData.memories),
      };

      console.log('Transformation summary:');
      console.log(`  - Users: ${transformedData.users.length}`);
      console.log(`  - Trial Clients: ${transformedData.trialClients.length}`);
      console.log(`  - Memories: ${transformedData.memories.length}`);
      console.log(`  - Tags: ${transformedData.tags.length}`);
      console.log(`  - Memory-Tag Relations: ${transformedData.memoryTags.length}`);
      console.log(`  - Schedules: ${transformedData.schedules.length}`);
      console.log(`  - Invitations: ${transformedData.invitations.length}`);
      console.log(`  - Stripe Sessions: ${transformedData.stripeSessions.length}`);
      console.log('✓ Transform complete\n');

      // Step 3: Import to SQL database
      console.log('STEP 3: Importing data to SQL database...');
      await this.importer.importAll(transformedData);
      console.log('✓ Import complete\n');

      console.log('========================================');
      console.log('Migration Complete! 🎉');
      console.log('========================================');

    } catch (error) {
      console.error('\n❌ Migration failed:', error);
      throw error;
    }
  }

  /**
   * Validate migration (compare record counts)
   */
  async validate(): Promise<boolean> {
    console.log('Validating migration...');

    const kvData = await this.exporter.exportAll();

    // Query SQL database for counts
    const tables = [
      'users',
      'trial_clients',
      'memories',
      'schedules',
      'invitations',
      'stripe_sessions',
    ];

    let isValid = true;

    for (const table of tables) {
      const { count, error } = await this.importer['supabase']
        .from(table)
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.error(`Error counting ${table}:`, error);
        isValid = false;
        continue;
      }

      const kvCount = (kvData as any)[table.replace('_', '') + 's']?.length || 0;
      const match = count === kvCount;

      console.log(`${table}: KV=${kvCount}, SQL=${count} ${match ? '✓' : '✗'}`);

      if (!match) isValid = false;
    }

    return isValid;
  }
}

// ============================================================================
// USAGE EXAMPLE
// ============================================================================

/**
 * Example usage (run in external environment):
 * 
 * const config = {
 *   supabaseUrl: process.env.SUPABASE_URL,
 *   supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
 *   batchSize: 100,
 *   dryRun: false, // Set to true for testing
 * };
 * 
 * const migrator = new MigrationOrchestrator(config);
 * await migrator.migrate();
 * 
 * // Validate
 * const isValid = await migrator.validate();
 * if (!isValid) {
 *   console.error('Validation failed!');
 * }
 */

// ============================================================================
// CLI RUNNER (For External Use)
// ============================================================================

if (import.meta.main) {
  console.log('This migration script is for EXTERNAL USE ONLY');
  console.log('It cannot be run in the Figma Make environment.');
  console.log('');
  console.log('To use this script:');
  console.log('1. Deploy to external infrastructure (AWS Lambda, GCP Cloud Function, etc.)');
  console.log('2. Apply SQL migration: psql -f 001_initial_schema.sql');
  console.log('3. Run this transformation script');
  console.log('4. Validate the migration');
}
