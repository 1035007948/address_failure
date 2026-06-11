import { query } from '../db/connection';
import { SignAttempt, RiskLevel, SignAttemptStatus, CreateSignAttemptInput, UpdateSignAttemptInput } from '../models/sign-attempt';

export class SignAttemptRepository {
  async findAll(riskLevel?: RiskLevel, status?: SignAttemptStatus, page = 1, limit = 20): Promise<{ attempts: SignAttempt[]; total: number }> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;
    
    if (riskLevel) {
      conditions.push(`risk_level = $${paramIndex++}`);
      params.push(riskLevel);
    }
    if (status) {
      conditions.push(`status = $${paramIndex++}`);
      params.push(status);
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    
    const countRes = await query(`SELECT COUNT(*) FROM sign_attempts ${whereClause}`, params);
    
    const sql = `SELECT * FROM sign_attempts ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, (page - 1) * limit);
    
    const res = await query(sql, params);
    return { attempts: res.rows as SignAttempt[], total: parseInt(countRes.rows[0].count, 10) };
  }

  async findById(id: string): Promise<SignAttempt | null> {
    const res = await query('SELECT * FROM sign_attempts WHERE id = $1', [id]);
    return res.rows[0] as SignAttempt || null;
  }

  async create(input: CreateSignAttemptInput): Promise<SignAttempt> {
    const res = await query(
      `INSERT INTO sign_attempts (task_id, task_no, customer_id, address, risk_level, attempt_count, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       RETURNING *`,
      [input.task_id, input.task_no, input.customer_id, input.address, input.risk_level, input.attempt_count, SignAttemptStatus.ATTEMPTED]
    );
    return res.rows[0] as SignAttempt;
  }

  async updateConclusion(id: string, input: UpdateSignAttemptInput): Promise<SignAttempt | null> {
    const fields: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;
    
    if (input.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      params.push(input.status);
    }
    if (input.conclusion !== undefined) {
      fields.push(`conclusion = $${paramIndex++}`);
      params.push(input.conclusion);
    }
    if (input.handler_id !== undefined) {
      fields.push(`handler_id = $${paramIndex++}`);
      params.push(input.handler_id);
    }
    
    if (fields.length === 0) return this.findById(id);
    
    fields.push(`handled_at = NOW(), updated_at = NOW()`);
    params.push(id);
    
    const res = await query(
      `UPDATE sign_attempts SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    return res.rows[0] as SignAttempt || null;
  }

  async findByAddress(address: string): Promise<SignAttempt[]> {
    const res = await query('SELECT * FROM sign_attempts WHERE address = $1 ORDER BY created_at DESC', [address]);
    return res.rows as SignAttempt[];
  }

  async getHighRiskByAddress(address: string, days = 30): Promise<SignAttempt[]> {
    const res = await query(
      `SELECT * FROM sign_attempts WHERE address = $1 AND risk_level IN ($2, $3) AND created_at >= NOW() - INTERVAL '${days} days' ORDER BY created_at DESC`,
      [address, RiskLevel.HIGH, RiskLevel.CRITICAL]
    );
    return res.rows as SignAttempt[];
  }
}
