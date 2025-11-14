-- Timeless Love - Auth Integration
-- Migration: 20250111000002_auth_integration
-- Description: Integrate with Supabase Auth and create auth-related functions

-- ============================================
-- SYNC AUTH USERS TO USERS TABLE
-- ============================================

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (
    id,
    email,
    display_name,
    role,
    date_of_birth,
    favorite_color,
    pet_name,
    parent_email
  ) VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'parent'),
    (NEW.raw_user_meta_data->>'date_of_birth')::date,
    NEW.raw_user_meta_data->>'favorite_color',
    NEW.raw_user_meta_data->>'pet_name',
    NEW.raw_user_meta_data->>'parent_email'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    display_name = EXCLUDED.display_name,
    updated_at = NOW();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to sync auth.users to public.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- USER PROFILE FUNCTIONS
-- ============================================

-- Function to get user profile with related data
CREATE OR REPLACE FUNCTION get_user_profile(p_user_id UUID)
RETURNS TABLE (
  id UUID,
  email VARCHAR,
  display_name VARCHAR,
  role VARCHAR,
  date_of_birth DATE,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  children_count BIGINT,
  memories_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id,
    u.email,
    u.display_name,
    u.role,
    u.date_of_birth,
    u.avatar_url,
    u.created_at,
    COUNT(DISTINCT r.child_id) AS children_count,
    COUNT(DISTINCT m.id) AS memories_count
  FROM users u
  LEFT JOIN relationships r ON u.id = r.parent_id
  LEFT JOIN memories m ON u.id = m.parent_id AND m.deleted_at IS NULL
  WHERE u.id = p_user_id AND u.deleted_at IS NULL
  GROUP BY u.id, u.email, u.display_name, u.role, u.date_of_birth, u.avatar_url, u.created_at;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get children for a parent
CREATE OR REPLACE FUNCTION get_children(p_parent_id UUID)
RETURNS TABLE (
  id UUID,
  display_name VARCHAR,
  date_of_birth DATE,
  avatar_url TEXT,
  relationship_type VARCHAR,
  memories_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id,
    u.display_name,
    u.date_of_birth,
    u.avatar_url,
    r.relationship_type,
    COUNT(DISTINCT mr.memory_id) AS memories_count
  FROM users u
  INNER JOIN relationships r ON u.id = r.child_id
  LEFT JOIN memory_recipients mr ON u.id = mr.recipient_id
  WHERE r.parent_id = p_parent_id 
    AND u.deleted_at IS NULL
    AND u.role = 'child'
  GROUP BY u.id, u.display_name, u.date_of_birth, u.avatar_url, r.relationship_type;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- AUTHENTICATION POLICIES
-- ============================================

-- Policy to allow users to view children they're related to
CREATE POLICY "Parents can view their children" ON users
  FOR SELECT
  USING (
    id IN (
      SELECT child_id FROM relationships WHERE parent_id = auth.uid()
    )
  );

-- ============================================
-- SESSION MANAGEMENT
-- ============================================

-- Table to track active sessions (for security)
CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_token TEXT NOT NULL,
  ip_address INET,
  user_agent TEXT,
  last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(session_token)
);

-- Indexes
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_token ON user_sessions(session_token);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at);

-- Row Level Security
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sessions" ON user_sessions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Function to clean up expired sessions
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void AS $$
BEGIN
  DELETE FROM user_sessions WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- PASSWORD RESET & SECURITY
-- ============================================

-- Table for failed login attempts (rate limiting)
CREATE TABLE login_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255),
  ip_address INET NOT NULL,
  success BOOLEAN DEFAULT FALSE,
  attempted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_login_attempts_email ON login_attempts(email, attempted_at DESC);
CREATE INDEX idx_login_attempts_ip ON login_attempts(ip_address, attempted_at DESC);

-- Function to check if account is locked
CREATE OR REPLACE FUNCTION is_account_locked(p_email VARCHAR, p_ip INET)
RETURNS BOOLEAN AS $$
DECLARE
  v_failed_attempts INTEGER;
BEGIN
  -- Count failed attempts in last 15 minutes
  SELECT COUNT(*) INTO v_failed_attempts
  FROM login_attempts
  WHERE (email = p_email OR ip_address = p_ip)
    AND success = FALSE
    AND attempted_at > NOW() - INTERVAL '15 minutes';
  
  -- Lock after 5 failed attempts
  RETURN v_failed_attempts >= 5;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to record login attempt
CREATE OR REPLACE FUNCTION record_login_attempt(
  p_email VARCHAR,
  p_ip INET,
  p_success BOOLEAN
)
RETURNS void AS $$
BEGIN
  INSERT INTO login_attempts (email, ip_address, success)
  VALUES (p_email, p_ip, p_success);
  
  -- Clean up old attempts (older than 1 hour)
  DELETE FROM login_attempts WHERE attempted_at < NOW() - INTERVAL '1 hour';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- CHILD AUTHENTICATION HELPERS
-- ============================================

-- Function to verify child login with security questions
CREATE OR REPLACE FUNCTION verify_child_login(
  p_display_name VARCHAR,
  p_favorite_color VARCHAR,
  p_pet_name VARCHAR
)
RETURNS TABLE (
  user_id UUID,
  success BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id,
    TRUE
  FROM users u
  WHERE u.role = 'child'
    AND u.deleted_at IS NULL
    AND LOWER(u.display_name) = LOWER(p_display_name)
    AND LOWER(u.favorite_color) = LOWER(p_favorite_color)
    AND LOWER(u.pet_name) = LOWER(p_pet_name)
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- AUDIT TRIGGERS
-- ============================================

-- Function to audit memory access
CREATE OR REPLACE FUNCTION audit_memory_access()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'SELECT' THEN
    -- Log memory view
    INSERT INTO access_logs (user_id, action, resource_type, resource_id)
    VALUES (auth.uid(), 'view_memory', 'memory', NEW.id);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- HELPER VIEWS
-- ============================================

-- View for user's accessible memories
CREATE OR REPLACE VIEW accessible_memories AS
SELECT 
  m.*,
  u.display_name AS parent_name,
  ARRAY_AGG(DISTINCT t.name) AS tags,
  CASE 
    WHEN m.parent_id = auth.uid() THEN TRUE
    WHEN mr.recipient_id = auth.uid() AND m.is_released = TRUE THEN TRUE
    ELSE FALSE
  END AS can_view
FROM memories m
INNER JOIN users u ON m.parent_id = u.id
LEFT JOIN memory_tags mt ON m.id = mt.memory_id
LEFT JOIN tags t ON mt.tag_id = t.id
LEFT JOIN memory_recipients mr ON m.id = mr.memory_id
WHERE m.deleted_at IS NULL
GROUP BY m.id, u.display_name, mr.recipient_id;

-- Grant access to authenticated users
GRANT SELECT ON accessible_memories TO authenticated;

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON FUNCTION handle_new_user() IS 'Automatically syncs new auth users to the users table';
COMMENT ON FUNCTION get_user_profile(UUID) IS 'Retrieves comprehensive user profile with stats';
COMMENT ON FUNCTION get_children(UUID) IS 'Gets all children for a parent with memory counts';
COMMENT ON FUNCTION is_account_locked(VARCHAR, INET) IS 'Checks if account is locked due to failed login attempts';
COMMENT ON TABLE user_sessions IS 'Tracks active user sessions for security monitoring';
COMMENT ON TABLE login_attempts IS 'Records login attempts for rate limiting and security';
