import { query } from '../db/connection';
import { FailureReason, FailureReasonCategory, FailureReasonStatus, CreateFailureReasonInput } from '../models/failure-reason';

export class FailureReasonRepository {
  async findAll(category?: FailureReasonCategory, status?: FailureReasonStatus, page = 1, limit = 20): Promise<{ reasons: FailureReason[]; total: number }> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;
    
    if (category) {
      conditions.push(`category = $${paramIndex++}`);
      params.push(category);
    }
    if (status) {
      conditions.push(`status = $${paramIndex++}`);
      params.push(status);
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    
    const countRes = await query(`SELECT COUNT(*) FROM failure_reasons ${whereClause}`, params);
    
    const sql = `SELECT * FROM failure_reasons ${whereClause} ORDER BY updated_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, (page - 1) * limit);
    
    const res = await query(sql, params);
    return { reasons: res.rows as FailureReason[], total: parseInt(countRes.rows[0].count, 10) };
  }

  async findById(id: string): Promise<FailureReason | null> {
    const res = await query('SELECT * FROM failure_reasons WHERE id = $1', [id]);
    return res.rows[0] as FailureReason || null;
  }

  async create(input: CreateFailureReasonInput): Promise<FailureReason> {
    const res = await query(
      `INSERT INTO failure_reasons (category, reason_code, reason_desc, target_type, target_id, status, suggested_reschedule_strategy, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       RETURNING *`,
      [input.category, input.reason_code, input.reason_desc, input.target_type, input.target_id, FailureReasonStatus.PENDING_REVIEW, input.suggested_reschedule_strategy || '']
    );
    return res.rows[0] as FailureReason;
  }

  async batchCreate(inputs: CreateFailureReasonInput[]): Promise<FailureReason[]> {
    if (inputs.length === 0) return [];
    
    const values = inputs.map((_, i) => {
      const offset = i * 7;
      return `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6}, $${offset + 7}, NOW(), NOW())`;
    }).join(', ');
    
    const params: unknown[] = [];
    inputs.forEach(input => {
      params.push(input.category, input.reason_code, input.reason_desc, input.target_type, input.target_id, FailureReasonStatus.PENDING_REVIEW, input.suggested_reschedule_strategy || '');
    });
    
    const res = await query(
      `INSERT INTO failure_reasons (category, reason_code, reason_desc, target_type, target_id, status, suggested_reschedule_strategy, created_at, updated_at)
       VALUES ${values} RETURNING *`,
      params
    );
    return res.rows as FailureReason[];
  }

  async updateStatus(id: string, status: FailureReasonStatus): Promise<FailureReason | null> {
    const res = await query(
      'UPDATE failure_reasons SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [status, id]
    );
    return res.rows[0] as FailureReason || null;
  }

  async findByTarget(targetType: string, targetId: string): Promise<FailureReason[]> {
    const res = await query('SELECT * FROM failure_reasons WHERE target_type = $1 AND target_id = $2 ORDER BY created_at DESC', [targetType, targetId]);
    return res.rows as FailureReason[];
  }
}
