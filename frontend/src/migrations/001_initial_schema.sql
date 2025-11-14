-- ============================================================================
-- Timeless Love - Initial Database Schema
-- Migration: 001_initial_schema.sql
-- 
-- WARNING: This file is for REFERENCE ONLY
-- It CANNOT be executed in Figma Make environment
-- Use this when migrating to external infrastructure (AWS RDS, GCP Cloud SQL, etc.)
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- USERS TABLE (Parents and Children)
-- ============================================================================

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  display_name VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('parent', 'child')),
  
  -- Parent-specific fields
  plan_id VARCHAR(50),
  subscription_status VARCHAR(50) CHECK (subscription_status IN ('trial', 'active', 'cancelled', 'inactive', 'past_due')),
  subscription_id VARCHAR(255), -- Stripe subscription ID
  stripe_customer_id VARCHAR(255),
  phone VARCHAR(50),
  
  -- Child-specific fields
  date_of_birth DATE,
  favorite_color VARCHAR(50), -- Security question
  pet_name VARCHAR(100), -- Security question
  parent_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Trial data (for parents who converted)
  converted_from_trial BOOLEAN DEFAULT FALSE,
  trial_start_date TIMESTAMP,
  trial_end_date TIMESTAMP,
  
  -- Metadata
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending_parent', 'suspended')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_login_at TIMESTAMP,
  
  -- Indexes
  CONSTRAINT check_parent_has_email CHECK (role != 'parent' OR email IS NOT NULL),
  CONSTRAINT check_child_has_parent_eventually CHECK (role != 'child' OR parent_id IS NOT NULL OR status = 'pending_parent')
);

-- Indexes for users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_parent_id ON users(parent_id);
CREATE INDEX idx_users_subscription_status ON users(subscription_status);
CREATE INDEX idx_users_created_at ON users(created_at);

-- ============================================================================
-- TRIAL CLIENTS TABLE
-- ============================================================================

CREATE TABLE trial_clients (
  id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  email VARCHAR(255) UNIQUE NOT NULL,
  display_name VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  plan_id VARCHAR(50) NOT NULL,
  
  -- Trial metadata
  trial_start_date TIMESTAMP NOT NULL,
  trial_end_date TIMESTAMP NOT NULL,
  trial_days_remaining INTEGER GENERATED ALWAYS AS (
    EXTRACT(DAY FROM (trial_end_date - NOW()))
  ) STORED,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'converted', 'cancelled', 'expired')),
  
  -- Feature engineering for conversion prediction
  number_of_children INTEGER DEFAULT 0,
  children_ages VARCHAR(255),
  intended_use TEXT,
  referral_source VARCHAR(100),
  
  -- Engagement tracking
  signup_date TIMESTAMP DEFAULT NOW(),
  last_login_date TIMESTAMP,
  login_count INTEGER DEFAULT 0,
  memories_uploaded INTEGER DEFAULT 0,
  memories_viewed INTEGER DEFAULT 0,
  children_added INTEGER DEFAULT 0,
  features_used JSONB DEFAULT '[]'::jsonb,
  ai_interactions INTEGER DEFAULT 0,
  
  -- Conversion scoring
  engagement_score INTEGER DEFAULT 0 CHECK (engagement_score BETWEEN 0 AND 100),
  feature_adoption_score INTEGER DEFAULT 0 CHECK (feature_adoption_score BETWEEN 0 AND 100),
  conversion_likelihood VARCHAR(20) DEFAULT 'unknown' CHECK (conversion_likelihood IN ('unknown', 'low', 'medium', 'high')),
  
  -- Payment info
  stripe_customer_id VARCHAR(255),
  stripe_payment_method_id VARCHAR(255),
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  converted_at TIMESTAMP,
  
  CONSTRAINT trial_end_after_start CHECK (trial_end_date > trial_start_date)
);

-- Indexes for trial_clients
CREATE INDEX idx_trial_clients_email ON trial_clients(email);
CREATE INDEX idx_trial_clients_status ON trial_clients(status);
CREATE INDEX idx_trial_clients_trial_end_date ON trial_clients(trial_end_date);
CREATE INDEX idx_trial_clients_conversion_likelihood ON trial_clients(conversion_likelihood);
CREATE INDEX idx_trial_clients_engagement_score ON trial_clients(engagement_score);

-- ============================================================================
-- MEMORIES TABLE
-- ============================================================================

CREATE TABLE memories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Content
  title VARCHAR(500) NOT NULL,
  description TEXT,
  file_url TEXT NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_type VARCHAR(100),
  file_size_bytes BIGINT,
  
  -- Release configuration
  release_mode VARCHAR(20) NOT NULL CHECK (release_mode IN ('immediate', 'timed', 'age_unlock')),
  release_date TIMESTAMP,
  unlock_age INTEGER,
  
  -- Status
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('safe', 'pending', 'processing', 'flagged', 'removed')),
  processing_stage VARCHAR(50) DEFAULT 'uploaded' CHECK (processing_stage IN ('uploaded', 'enriching', 'moderating', 'encrypting', 'complete')),
  is_released BOOLEAN DEFAULT FALSE,
  delivered_at TIMESTAMP,
  
  -- AI Enrichment (JSONB for flexibility)
  enrichment JSONB DEFAULT '{}'::jsonb,
  /*
  enrichment structure:
  {
    "aiCaption": "string",
    "detectedObjects": ["object1", "object2"],
    "emotionalTone": "string",
    "ageAppropriate": boolean,
    "suggestedTags": ["tag1", "tag2"]
  }
  */
  
  -- Metadata
  original_file_name VARCHAR(500),
  thumbnail_url TEXT,
  duration_seconds INTEGER, -- For videos
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP, -- Soft delete
  url_refreshed_at TIMESTAMP,
  
  CONSTRAINT check_release_date_for_timed CHECK (
    release_mode != 'timed' OR release_date IS NOT NULL
  ),
  CONSTRAINT check_unlock_age_for_age_unlock CHECK (
    release_mode != 'age_unlock' OR unlock_age IS NOT NULL
  )
);

-- Indexes for memories
CREATE INDEX idx_memories_parent_id ON memories(parent_id);
CREATE INDEX idx_memories_recipient_id ON memories(recipient_id);
CREATE INDEX idx_memories_release_date ON memories(release_date);
CREATE INDEX idx_memories_is_released ON memories(is_released);
CREATE INDEX idx_memories_status ON memories(status);
CREATE INDEX idx_memories_created_at ON memories(created_at DESC);
CREATE INDEX idx_memories_deleted_at ON memories(deleted_at) WHERE deleted_at IS NULL; -- Partial index for active memories

-- Full-text search on title and description
CREATE INDEX idx_memories_search ON memories USING GIN (to_tsvector('english', title || ' ' || COALESCE(description, '')));

-- ============================================================================
-- TAGS TABLE (Many-to-Many with Memories)
-- ============================================================================

CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) UNIQUE NOT NULL,
  normalized_name VARCHAR(100) UNIQUE NOT NULL, -- lowercase, trimmed
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_tags_normalized_name ON tags(normalized_name);
CREATE INDEX idx_tags_usage_count ON tags(usage_count DESC);

-- Junction table for memories and tags
CREATE TABLE memory_tags (
  memory_id UUID NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (memory_id, tag_id)
);

CREATE INDEX idx_memory_tags_memory_id ON memory_tags(memory_id);
CREATE INDEX idx_memory_tags_tag_id ON memory_tags(tag_id);

-- ============================================================================
-- SCHEDULES TABLE
-- ============================================================================

CREATE TABLE schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  memory_id UUID UNIQUE NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
  release_date TIMESTAMP NOT NULL,
  release_mode VARCHAR(20) NOT NULL,
  unlock_age INTEGER,
  status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'delivered', 'cancelled', 'failed')),
  delivery_attempted_at TIMESTAMP,
  delivery_error TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_schedules_release_date ON schedules(release_date);
CREATE INDEX idx_schedules_status ON schedules(status);
CREATE INDEX idx_schedules_memory_id ON schedules(memory_id);

-- ============================================================================
-- INVITATIONS TABLE (Consolidated)
-- ============================================================================

CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Type of invitation
  invitation_type VARCHAR(20) NOT NULL CHECK (invitation_type IN ('child_to_parent', 'parent_to_child')),
  
  -- Parent info
  parent_id UUID REFERENCES users(id) ON DELETE CASCADE,
  parent_email VARCHAR(255) NOT NULL,
  parent_name VARCHAR(255),
  
  -- Child info
  child_id UUID REFERENCES users(id) ON DELETE CASCADE,
  child_email VARCHAR(255),
  child_name VARCHAR(255) NOT NULL,
  
  -- Invitation details
  message TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'cancelled', 'expired')),
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  accepted_at TIMESTAMP,
  cancelled_at TIMESTAMP,
  expires_at TIMESTAMP NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
  
  CONSTRAINT check_child_initiated_has_child_id CHECK (
    invitation_type != 'child_to_parent' OR child_id IS NOT NULL
  ),
  CONSTRAINT check_parent_initiated_has_parent_id CHECK (
    invitation_type != 'parent_to_child' OR parent_id IS NOT NULL
  )
);

-- Indexes for invitations
CREATE INDEX idx_invitations_parent_email ON invitations(parent_email);
CREATE INDEX idx_invitations_child_email ON invitations(child_email);
CREATE INDEX idx_invitations_parent_id ON invitations(parent_id);
CREATE INDEX idx_invitations_child_id ON invitations(child_id);
CREATE INDEX idx_invitations_status ON invitations(status);
CREATE INDEX idx_invitations_expires_at ON invitations(expires_at);

-- ============================================================================
-- STRIPE SESSIONS TABLE
-- ============================================================================

CREATE TABLE stripe_sessions (
  session_id VARCHAR(255) PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  session_type VARCHAR(20) NOT NULL CHECK (session_type IN ('checkout', 'trial_setup')),
  plan_id VARCHAR(50),
  email VARCHAR(255) NOT NULL,
  amount_cents INTEGER,
  currency VARCHAR(3) DEFAULT 'USD',
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled', 'expired')),
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  expires_at TIMESTAMP
);

CREATE INDEX idx_stripe_sessions_user_id ON stripe_sessions(user_id);
CREATE INDEX idx_stripe_sessions_status ON stripe_sessions(status);
CREATE INDEX idx_stripe_sessions_created_at ON stripe_sessions(created_at DESC);

-- ============================================================================
-- ACTIVITY LOG TABLE (For Engagement Tracking)
-- ============================================================================

CREATE TABLE activity_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_type VARCHAR(100) NOT NULL,
  event_data JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for activity_log
CREATE INDEX idx_activity_log_user_id ON activity_log(user_id);
CREATE INDEX idx_activity_log_event_type ON activity_log(event_type);
CREATE INDEX idx_activity_log_created_at ON activity_log(created_at DESC);

-- Partial index for recent activity (last 90 days)
CREATE INDEX idx_activity_log_recent ON activity_log(user_id, created_at DESC)
  WHERE created_at > NOW() - INTERVAL '90 days';

-- ============================================================================
-- NOTIFICATIONS TABLE
-- ============================================================================

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  notification_type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  data JSONB,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- ============================================================================
-- PARENT STATS TABLE (Denormalized for Performance)
-- ============================================================================

CREATE TABLE parent_stats (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  total_memories INTEGER DEFAULT 0,
  total_children INTEGER DEFAULT 0,
  storage_used_bytes BIGINT DEFAULT 0,
  last_memory_upload TIMESTAMP,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================================================
-- FUNCTIONS AND TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_trial_clients_updated_at BEFORE UPDATE ON trial_clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_memories_updated_at BEFORE UPDATE ON memories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_schedules_updated_at BEFORE UPDATE ON schedules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_parent_stats_updated_at BEFORE UPDATE ON parent_stats
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update parent stats on memory insert
CREATE OR REPLACE FUNCTION update_parent_stats_on_memory_insert()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO parent_stats (user_id, total_memories, last_memory_upload, storage_used_bytes)
  VALUES (NEW.parent_id, 1, NEW.created_at, COALESCE(NEW.file_size_bytes, 0))
  ON CONFLICT (user_id) DO UPDATE SET
    total_memories = parent_stats.total_memories + 1,
    last_memory_upload = NEW.created_at,
    storage_used_bytes = parent_stats.storage_used_bytes + COALESCE(NEW.file_size_bytes, 0),
    updated_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_parent_stats_on_memory_insert
  AFTER INSERT ON memories
  FOR EACH ROW EXECUTE FUNCTION update_parent_stats_on_memory_insert();

-- Function to update parent stats on memory delete
CREATE OR REPLACE FUNCTION update_parent_stats_on_memory_delete()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE parent_stats SET
    total_memories = GREATEST(0, total_memories - 1),
    storage_used_bytes = GREATEST(0, storage_used_bytes - COALESCE(OLD.file_size_bytes, 0)),
    updated_at = NOW()
  WHERE user_id = OLD.parent_id;
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_parent_stats_on_memory_delete
  AFTER DELETE ON memories
  FOR EACH ROW EXECUTE FUNCTION update_parent_stats_on_memory_delete();

-- Function to update tag usage count
CREATE OR REPLACE FUNCTION update_tag_usage_count()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE tags SET usage_count = usage_count + 1 WHERE id = NEW.tag_id;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE tags SET usage_count = GREATEST(0, usage_count - 1) WHERE id = OLD.tag_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_tag_usage_count
  AFTER INSERT OR DELETE ON memory_tags
  FOR EACH ROW EXECUTE FUNCTION update_tag_usage_count();

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- View for released memories accessible by children
CREATE VIEW released_memories AS
SELECT 
  m.*,
  u.display_name as parent_name,
  r.display_name as recipient_name
FROM memories m
LEFT JOIN users u ON m.parent_id = u.id
LEFT JOIN users r ON m.recipient_id = r.id
WHERE 
  m.is_released = TRUE 
  AND m.deleted_at IS NULL
  AND (m.release_mode = 'immediate' OR m.release_date <= NOW());

-- View for pending scheduled deliveries
CREATE VIEW pending_deliveries AS
SELECT 
  s.*,
  m.title,
  m.parent_id,
  m.recipient_id,
  u.email as recipient_email,
  u.display_name as recipient_name
FROM schedules s
JOIN memories m ON s.memory_id = m.id
LEFT JOIN users u ON m.recipient_id = u.id
WHERE 
  s.status = 'scheduled' 
  AND s.release_date <= NOW()
  AND m.is_released = FALSE;

-- View for active trial clients
CREATE VIEW active_trials AS
SELECT 
  tc.*,
  EXTRACT(DAY FROM (tc.trial_end_date - NOW())) as days_remaining
FROM trial_clients tc
WHERE 
  tc.status = 'active' 
  AND tc.trial_end_date > NOW();

-- View for high-value trial clients
CREATE VIEW high_value_trials AS
SELECT *
FROM trial_clients
WHERE 
  status = 'active'
  AND (
    engagement_score >= 70 
    OR conversion_likelihood = 'high'
    OR memories_uploaded >= 5
  );

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE trial_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY users_select_own ON users
  FOR SELECT USING (auth.uid() = id);

-- Parents can read their children's data
CREATE POLICY users_select_children ON users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users p 
      WHERE p.id = auth.uid() 
      AND p.role = 'parent' 
      AND users.parent_id = p.id
    )
  );

-- Parents can only see their own memories
CREATE POLICY memories_select_parent ON memories
  FOR SELECT USING (parent_id = auth.uid());

-- Children can only see released memories assigned to them
CREATE POLICY memories_select_child ON memories
  FOR SELECT USING (
    recipient_id = auth.uid() 
    AND is_released = TRUE
    AND deleted_at IS NULL
  );

-- Parents can insert their own memories
CREATE POLICY memories_insert_parent ON memories
  FOR INSERT WITH CHECK (parent_id = auth.uid());

-- Parents can update their own memories
CREATE POLICY memories_update_parent ON memories
  FOR UPDATE USING (parent_id = auth.uid());

-- Parents can delete their own memories
CREATE POLICY memories_delete_parent ON memories
  FOR DELETE USING (parent_id = auth.uid());

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Composite indexes for common queries
CREATE INDEX idx_memories_parent_released ON memories(parent_id, is_released, created_at DESC);
CREATE INDEX idx_memories_recipient_released ON memories(recipient_id, is_released, release_date);
CREATE INDEX idx_users_role_status ON users(role, status);
CREATE INDEX idx_trial_clients_status_end_date ON trial_clients(status, trial_end_date);

-- Partial indexes for active records only
CREATE INDEX idx_active_users ON users(id) WHERE status = 'active';
CREATE INDEX idx_active_memories ON memories(id) WHERE deleted_at IS NULL;
CREATE INDEX idx_pending_schedules ON schedules(release_date) WHERE status = 'scheduled';

-- ============================================================================
-- SAMPLE DATA FOR TESTING (Optional)
-- ============================================================================

-- Insert sample parent user
-- INSERT INTO users (email, display_name, role, plan_id, subscription_status) 
-- VALUES ('parent@example.com', 'Sarah Johnson', 'parent', 'basic', 'active');

-- Insert sample child user
-- INSERT INTO users (display_name, role, date_of_birth, favorite_color, pet_name, parent_id, status)
-- VALUES ('Emma Johnson', 'child', '2015-06-15', 'purple', 'Max', 
--   (SELECT id FROM users WHERE email = 'parent@example.com'), 'active');

-- ============================================================================
-- END OF MIGRATION
-- ============================================================================

-- To apply this migration:
-- psql -U your_user -d your_database -f 001_initial_schema.sql
