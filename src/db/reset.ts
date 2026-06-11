import { query, pool } from '../db/connection';

async function resetDatabase() {
  console.log('Resetting database...');
  
  await query('DROP TABLE IF EXISTS audit_logs CASCADE');
  await query('DROP TABLE IF EXISTS rule_configs CASCADE');
  await query('DROP TABLE IF EXISTS review_tags CASCADE');
  await query('DROP TABLE IF EXISTS sign_attempts CASCADE');
  await query('DROP TABLE IF EXISTS customer_notes CASCADE');
  await query('DROP TABLE IF EXISTS driver_shifts CASCADE');
  await query('DROP TABLE IF EXISTS reschedule_windows CASCADE');
  await query('DROP TABLE IF EXISTS failure_reasons CASCADE');
  await query('DROP TABLE IF EXISTS delivery_tasks CASCADE');
  
  console.log('All tables dropped.');
  console.log('Run "npm run db:init" to recreate schema, then "npm run db:seed" to insert seed data.');
  
  await pool.end();
}

resetDatabase().catch(console.error);
