-- Timeless Love - Initial Database Schema
-- Migration: 20250111000001_initial_schema
-- Description: Create core tables for users, memories, relationships, and delivery schedules

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE,
  display_name VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('parent', 'child')),
  date_of_birth DATE,
  avatar_url TEXT,
  
  -- Child-specific fields
  favorite_color VARCHAR(50),
  pet_name VARCHAR(100),
  parent_email VARCHAR(255),
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE,
  
  -- Constraints
  CONSTRAINT email_required_for_parent CHECK (
    role = 'child' OR (role = 'parent' AND email IS NOT NULL)
  ),
  CONSTRAINT date_of_birth_required_for_child CHECK (
    role = 'parent' OR (role = 'child' AND date_of_birth IS NOT NULL)
  )
);

-- Create indexes
CREATE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_role ON users(role) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_parent_email ON users(parent_email) WHERE role = 'child' AND deleted_at IS NULL;

-- Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE
  USING (auth.uid() = id);

-- ============================================
-- RELATIONSHIPS TABLE
-- ============================================
CREATE TABLE relationships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  relationship_type VARCHAR(20) DEFAULT 'parent' CHECK (relationship_type IN ('parent', 'guardian', 'grandparent')),
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  UNIQUE(parent_id, child_id),
  CHECK (parent_id != child_id)
);

-- Indexes
CREATE INDEX idx_relationships_parent_id ON relationships(parent_id);
CREATE INDEX idx_relationships_child_id ON relationships(child_id);

-- Row Level Security
ALTER TABLE relationships ENABLE ROW LEVEL SECURITY;

-- Parents can view their relationships
CREATE POLICY "Parents can view their relationships" ON relationships
  FOR SELECT
  USING (auth.uid() = parent_id OR auth.uid() = child_id);

-- ============================================
-- TAGS TABLE
-- ============================================
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) UNIQUE NOT NULL,
  category VARCHAR(30) CHECK (category IN ('emotion', 'event', 'person', 'place', 'activity', 'milestone', 'general')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_tags_name ON tags(name);
CREATE INDEX idx_tags_category ON tags(category);

-- Make tags publicly readable
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Tags are viewable by authenticated users" ON tags
  FOR SELECT
  TO authenticated
  USING (true);

-- ============================================
-- MEMORIES TABLE
-- ============================================
CREATE TABLE memories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Content
  title VARCHAR(255) NOT NULL,
  description TEXT,
  
  -- File information
  file_url TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_type VARCHAR(50) NOT NULL,
  file_size BIGINT,
  thumbnail_url TEXT,
  
  -- Release configuration
  release_mode VARCHAR(20) NOT NULL CHECK (release_mode IN ('immediate', 'timed', 'age_unlock')),
  release_date TIMESTAMP WITH TIME ZONE,
  unlock_age INTEGER CHECK (unlock_age > 0 AND unlock_age <= 100),
  
  -- Status and processing
  status VARCHAR(20) DEFAULT 'safe' CHECK (status IN ('uploaded', 'enriched', 'moderated', 'encrypted', 'safe', 'flagged', 'rejected')),
  processing_stage VARCHAR(20) DEFAULT 'complete' CHECK (processing_stage IN ('uploaded', 'enriching', 'moderating', 'encrypting', 'complete', 'failed')),
  
  -- Delivery tracking
  is_released BOOLEAN DEFAULT FALSE,
  delivered_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE,
  
  -- Constraints
  CONSTRAINT release_date_required_for_timed CHECK (
    release_mode != 'timed' OR release_date IS NOT NULL
  ),
  CONSTRAINT unlock_age_required_for_age_unlock CHECK (
    release_mode != 'age_unlock' OR unlock_age IS NOT NULL
  )
);

-- Indexes for performance
CREATE INDEX idx_memories_parent_id ON memories(parent_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_memories_release_date ON memories(release_date) WHERE deleted_at IS NULL AND is_released = FALSE;
CREATE INDEX idx_memories_status ON memories(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_memories_processing_stage ON memories(processing_stage) WHERE deleted_at IS NULL;
CREATE INDEX idx_memories_created_at ON memories(created_at DESC) WHERE deleted_at IS NULL;

-- Row Level Security
ALTER TABLE memories ENABLE ROW LEVEL SECURITY;

-- Parents can view their own memories
CREATE POLICY "Parents can view own memories" ON memories
  FOR SELECT
  USING (auth.uid() = parent_id);

-- Parents can insert their own memories
CREATE POLICY "Parents can create memories" ON memories
  FOR INSERT
  WITH CHECK (auth.uid() = parent_id);

-- Parents can update their own memories
CREATE POLICY "Parents can update own memories" ON memories
  FOR UPDATE
  USING (auth.uid() = parent_id);

-- Parents can delete their own memories (soft delete)
CREATE POLICY "Parents can delete own memories" ON memories
  FOR DELETE
  USING (auth.uid() = parent_id);

-- ============================================
-- MEMORY_RECIPIENTS TABLE (Many-to-Many)
-- ============================================
CREATE TABLE memory_recipients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  memory_id UUID NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Viewing tracking
  has_viewed BOOLEAN DEFAULT FALSE,
  viewed_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  UNIQUE(memory_id, recipient_id)
);

-- Indexes
CREATE INDEX idx_memory_recipients_memory_id ON memory_recipients(memory_id);
CREATE INDEX idx_memory_recipients_recipient_id ON memory_recipients(recipient_id);

-- Row Level Security
ALTER TABLE memory_recipients ENABLE ROW LEVEL SECURITY;

-- Recipients can view memories assigned to them (if released)
CREATE POLICY "Recipients can view their assigned memories" ON memory_recipients
  FOR SELECT
  USING (
    auth.uid() = recipient_id OR 
    auth.uid() IN (SELECT parent_id FROM memories WHERE id = memory_id)
  );

-- ============================================
-- MEMORY_TAGS TABLE (Many-to-Many)
-- ============================================
CREATE TABLE memory_tags (
  memory_id UUID NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  PRIMARY KEY (memory_id, tag_id)
);

-- Indexes
CREATE INDEX idx_memory_tags_memory_id ON memory_tags(memory_id);
CREATE INDEX idx_memory_tags_tag_id ON memory_tags(tag_id);

-- Row Level Security
ALTER TABLE memory_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Memory tags viewable with memory" ON memory_tags
  FOR SELECT
  USING (
    memory_id IN (SELECT id FROM memories WHERE auth.uid() = parent_id)
  );

-- ============================================
-- DELIVERY_SCHEDULES TABLE
-- ============================================
CREATE TABLE delivery_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  memory_id UUID NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
  
  -- Schedule configuration
  release_date TIMESTAMP WITH TIME ZONE NOT NULL,
  release_mode VARCHAR(20) NOT NULL,
  unlock_age INTEGER,
  
  -- Status tracking
  status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'processing', 'delivered', 'failed', 'cancelled')),
  executed_at TIMESTAMP WITH TIME ZONE,
  error_message TEXT,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  UNIQUE(memory_id)
);

-- Indexes
CREATE INDEX idx_delivery_schedules_memory_id ON delivery_schedules(memory_id);
CREATE INDEX idx_delivery_schedules_release_date ON delivery_schedules(release_date) WHERE status = 'scheduled';
CREATE INDEX idx_delivery_schedules_status ON delivery_schedules(status);

-- Row Level Security
ALTER TABLE delivery_schedules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Schedules viewable with memory" ON delivery_schedules
  FOR SELECT
  USING (
    memory_id IN (SELECT id FROM memories WHERE auth.uid() = parent_id)
  );

-- ============================================
-- ACCESS_LOGS TABLE (Audit Trail)
-- ============================================
CREATE TABLE access_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Action details
  action VARCHAR(50) NOT NULL,
  resource_type VARCHAR(50),
  resource_id UUID,
  
  -- Request details
  ip_address INET,
  user_agent TEXT,
  
  -- Result
  success BOOLEAN DEFAULT TRUE,
  error_message TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_access_logs_user_id ON access_logs(user_id);
CREATE INDEX idx_access_logs_created_at ON access_logs(created_at DESC);
CREATE INDEX idx_access_logs_action ON access_logs(action);
CREATE INDEX idx_access_logs_resource ON access_logs(resource_type, resource_id);

-- Row Level Security (only admins can view logs)
ALTER TABLE access_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own access logs" ON access_logs
  FOR SELECT
  USING (auth.uid() = user_id);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_memories_updated_at BEFORE UPDATE ON memories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_delivery_schedules_updated_at BEFORE UPDATE ON delivery_schedules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to log access
CREATE OR REPLACE FUNCTION log_access(
  p_user_id UUID,
  p_action VARCHAR,
  p_resource_type VARCHAR,
  p_resource_id UUID,
  p_ip_address INET,
  p_user_agent TEXT,
  p_success BOOLEAN DEFAULT TRUE,
  p_error_message TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_log_id UUID;
BEGIN
  INSERT INTO access_logs (
    user_id, action, resource_type, resource_id,
    ip_address, user_agent, success, error_message
  ) VALUES (
    p_user_id, p_action, p_resource_type, p_resource_id,
    p_ip_address, p_user_agent, p_success, p_error_message
  ) RETURNING id INTO v_log_id;
  
  RETURN v_log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- INITIAL DATA
-- ============================================

-- Insert common tags
INSERT INTO tags (name, category) VALUES
  ('family', 'general'),
  ('love', 'emotion'),
  ('birthday', 'event'),
  ('holiday', 'event'),
  ('milestone', 'milestone'),
  ('first-day', 'milestone'),
  ('graduation', 'milestone'),
  ('vacation', 'event'),
  ('school', 'activity'),
  ('sports', 'activity'),
  ('music', 'activity'),
  ('art', 'activity'),
  ('home', 'place'),
  ('memories', 'general'),
  ('joy', 'emotion'),
  ('pride', 'emotion'),
  ('nostalgia', 'emotion')
ON CONFLICT (name) DO NOTHING;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE users IS 'Stores both parent and child user accounts';
COMMENT ON TABLE relationships IS 'Links parents to their children';
COMMENT ON TABLE memories IS 'Core memory metadata and file references';
COMMENT ON TABLE memory_recipients IS 'Tracks which children can view which memories';
COMMENT ON TABLE delivery_schedules IS 'Manages timed delivery of memories';
COMMENT ON TABLE access_logs IS 'Audit trail for security and compliance';
COMMENT ON TABLE tags IS 'Categorized tags for organizing memories';
COMMENT ON TABLE memory_tags IS 'Associates tags with memories';

COMMENT ON COLUMN memories.status IS 'Processing pipeline status: uploaded → enriched → moderated → encrypted → safe';
COMMENT ON COLUMN memories.processing_stage IS 'Current processing stage for async operations';
COMMENT ON COLUMN memories.release_mode IS 'How the memory should be released: immediate, timed, or age_unlock';
