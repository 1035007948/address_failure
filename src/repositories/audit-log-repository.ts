import { query } from '../db/connection';

export interface AuditLog {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  operator_id: string;
  operator_name: string;
  detail: string;
  created_at: Date;
}

export class AuditLogRepository {
  async findByEntityType(entityType: string, entityId?: string, page = 1, limit = 50): Promise<{ logs: AuditLog[]; total: number }> {
    let sql = 'SELECT * FROM audit_logs WHERE entity_type = $1';
    const params: unknown[] = [entityType];
    let paramIndex = 2;
    
    if (entityId) {
      sql += ` AND entity_id = $${paramIndex++}`;
      params.push(entityId);
    }
    
    const countSql = sql.replace('SELECT *', 'SELECT COUNT(*)');
    const countRes = await query(countSql, params);
    
    sql += ' ORDER BY created_at DESC';
    sql += ` LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, (page - 1) * limit);
    
    const res = await query(sql, params);
    return { logs: res.rows as AuditLog[], total: parseInt(countRes.rows[0].count, 10) };
  }

  async create(action: string, entityType: string, entityId: string, operatorId: string, operatorName: string, detail: string): Promise<AuditLog> {
    const res = await query(
      `INSERT INTO audit_logs (action, entity_type, entity_id, operator_id, operator_name, detail, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       RETURNING *`,
      [action, entityType, entityId, operatorId, operatorName, detail]
    );
    return res.rows[0] as AuditLog;
  }

  async findAll(page = 1, limit = 50): Promise<{ logs: AuditLog[]; total: number }> {
    const countRes = await query('SELECT COUNT(*) FROM audit_logs');
    const res = await query(
      'SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, (page - 1) * limit]
    );
    return { logs: res.rows as AuditLog[], total: parseInt(countRes.rows[0].count, 10) };
  }
}
