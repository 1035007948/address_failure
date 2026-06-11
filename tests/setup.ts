import { pool } from '../src/db/connection';

beforeAll(async () => {
  process.env.DB_HOST = 'localhost';
  process.env.DB_PORT = '5432';
  process.env.DB_NAME = 'address_failure_db_test';
  process.env.DB_USER = 'postgres';
  process.env.DB_PASSWORD = 'postgres';
});

afterAll(async () => {
  await pool.end();
});
