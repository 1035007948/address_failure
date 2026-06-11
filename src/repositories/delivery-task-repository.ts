import { query } from '../db/connection';
import { DeliveryTask, DeliveryTaskStatus, CreateDeliveryTaskInput, UpdateDeliveryTaskInput } from '../models/delivery-task';

export class DeliveryTaskRepository {
  async findAll(status?: DeliveryTaskStatus, page = 1, limit = 20): Promise<{ tasks: DeliveryTask[]; total: number }> {
    let sql = 'SELECT * FROM delivery_tasks';
    const params: unknown[] = [];
    
    if (status) {
      sql += ' WHERE status = $1';
      params.push(status);
    }
    
    sql += ' ORDER BY updated_at DESC';
    sql += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, (page - 1) * limit);
    
    const countSql = status ? 'SELECT COUNT(*) FROM delivery_tasks WHERE status = $1' : 'SELECT COUNT(*) FROM delivery_tasks';
    const countRes = await query(countSql, status ? [status] : []);
    
    const res = await query(sql, params);
    return { tasks: res.rows as DeliveryTask[], total: parseInt(countRes.rows[0].count, 10) };
  }

  async findById(id: string): Promise<DeliveryTask | null> {
    const res = await query('SELECT * FROM delivery_tasks WHERE id = $1', [id]);
    return res.rows[0] as DeliveryTask || null;
  }

  async findByTaskNo(taskNo: string): Promise<DeliveryTask | null> {
    const res = await query('SELECT * FROM delivery_tasks WHERE task_no = $1', [taskNo]);
    return res.rows[0] as DeliveryTask || null;
  }

  async create(input: CreateDeliveryTaskInput): Promise<DeliveryTask> {
    const res = await query(
      `INSERT INTO delivery_tasks (task_no, task_name, status, customer_id, customer_name, address, driver_id, driver_name, shift_id, scheduled_date, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
       RETURNING *`,
      [input.task_no, input.task_name, DeliveryTaskStatus.PENDING, input.customer_id, input.customer_name, input.address, input.driver_id, input.driver_name, input.shift_id, input.scheduled_date]
    );
    return res.rows[0] as DeliveryTask;
  }

  async update(id: string, input: UpdateDeliveryTaskInput): Promise<DeliveryTask | null> {
    const fields: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;
    
    if (input.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      params.push(input.status);
    }
    if (input.reschedule_window_id !== undefined) {
      fields.push(`reschedule_window_id = $${paramIndex++}`);
      params.push(input.reschedule_window_id);
    }
    if (input.failure_reason_id !== undefined) {
      fields.push(`failure_reason_id = $${paramIndex++}`);
      params.push(input.failure_reason_id);
    }
    
    if (fields.length === 0) return this.findById(id);
    
    fields.push(`updated_at = NOW()`);
    params.push(id);
    
    const res = await query(
      `UPDATE delivery_tasks SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    return res.rows[0] as DeliveryTask || null;
  }

  async transitionStatus(id: string, fromStatus: DeliveryTaskStatus, toStatus: DeliveryTaskStatus): Promise<DeliveryTask | null> {
    const res = await query(
      `UPDATE delivery_tasks SET status = $1, updated_at = NOW() WHERE id = $2 AND status = $3 RETURNING *`,
      [toStatus, id, fromStatus]
    );
    return res.rows[0] as DeliveryTask || null;
  }

  async findByCustomerId(customerId: string): Promise<DeliveryTask[]> {
    const res = await query('SELECT * FROM delivery_tasks WHERE customer_id = $1 ORDER BY created_at DESC', [customerId]);
    return res.rows as DeliveryTask[];
  }

  async findByAddress(address: string): Promise<DeliveryTask[]> {
    const res = await query('SELECT * FROM delivery_tasks WHERE address = $1 ORDER BY created_at DESC', [address]);
    return res.rows as DeliveryTask[];
  }
}
