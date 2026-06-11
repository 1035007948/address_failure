import { query, pool } from '../db/connection';

const createTables = `
CREATE TABLE IF NOT EXISTS delivery_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_no VARCHAR(50) UNIQUE NOT NULL,
  task_name VARCHAR(200) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  customer_id VARCHAR(50) NOT NULL,
  customer_name VARCHAR(100) NOT NULL,
  address TEXT NOT NULL,
  driver_id VARCHAR(50) NOT NULL,
  driver_name VARCHAR(100) NOT NULL,
  shift_id VARCHAR(50) NOT NULL,
  scheduled_date TIMESTAMP NOT NULL,
  reschedule_window_id UUID,
  failure_reason_id UUID,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS failure_reasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category VARCHAR(50) NOT NULL,
  reason_code VARCHAR(50) NOT NULL,
  reason_desc TEXT NOT NULL,
  target_type VARCHAR(50) NOT NULL,
  target_id VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending_review',
  suggested_reschedule_strategy TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reschedule_windows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id VARCHAR(50) NOT NULL,
  owner_name VARCHAR(100) NOT NULL,
  window_name VARCHAR(200) NOT NULL,
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP NOT NULL,
  max_capacity INTEGER NOT NULL DEFAULT 0,
  current_bookings INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(50) NOT NULL DEFAULT 'available',
  matched_shift_ids JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS driver_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_no VARCHAR(50) UNIQUE NOT NULL,
  driver_id VARCHAR(50) NOT NULL,
  driver_name VARCHAR(100) NOT NULL,
  time_window_start TIMESTAMP NOT NULL,
  time_window_end TIMESTAMP NOT NULL,
  station_id VARCHAR(50) NOT NULL,
  station_name VARCHAR(100) NOT NULL,
  assigned_task_count INTEGER NOT NULL DEFAULT 0,
  completed_task_count INTEGER NOT NULL DEFAULT 0,
  failed_task_count INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(50) NOT NULL DEFAULT 'scheduled',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS customer_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id VARCHAR(50) NOT NULL,
  customer_name VARCHAR(100) NOT NULL,
  task_id VARCHAR(50) NOT NULL,
  note_content TEXT NOT NULL,
  note_type VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'active',
  created_by VARCHAR(50) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sign_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id VARCHAR(50) NOT NULL,
  task_no VARCHAR(50) NOT NULL,
  customer_id VARCHAR(50) NOT NULL,
  address TEXT NOT NULL,
  risk_level VARCHAR(50) NOT NULL DEFAULT 'low',
  attempt_count INTEGER NOT NULL DEFAULT 1,
  status VARCHAR(50) NOT NULL DEFAULT 'attempted',
  conclusion TEXT,
  handler_id VARCHAR(50),
  handled_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS review_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tag_name VARCHAR(100) NOT NULL,
  tag_category VARCHAR(50) NOT NULL,
  related_batch_id UUID,
  description TEXT NOT NULL,
  hit_count INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(50) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action VARCHAR(50) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id VARCHAR(100) NOT NULL,
  operator_id VARCHAR(50) NOT NULL,
  operator_name VARCHAR(100) NOT NULL,
  detail TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rule_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_key VARCHAR(100) UNIQUE NOT NULL,
  rule_name VARCHAR(200) NOT NULL,
  rule_desc TEXT NOT NULL,
  rule_type VARCHAR(50) NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  config_json JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_delivery_tasks_status ON delivery_tasks(status);
CREATE INDEX IF NOT EXISTS idx_delivery_tasks_customer ON delivery_tasks(customer_id);
CREATE INDEX IF NOT EXISTS idx_failure_reasons_category ON failure_reasons(category);
CREATE INDEX IF NOT EXISTS idx_failure_reasons_status ON failure_reasons(status);
CREATE INDEX IF NOT EXISTS idx_reschedule_windows_status ON reschedule_windows(status);
CREATE INDEX IF NOT EXISTS idx_driver_shifts_status ON driver_shifts(status);
CREATE INDEX IF NOT EXISTS idx_sign_attempts_risk ON sign_attempts(risk_level);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
`;

export async function initializeDatabase() {
  console.log('Initializing database schema...');
  await query(createTables);
  console.log('Database schema initialized successfully.');
  await pool.end();
}

initializeDatabase().catch(console.error);
