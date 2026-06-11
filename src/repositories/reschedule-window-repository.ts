import { query } from '../db/connection';
import { RescheduleWindow, RescheduleWindowStatus, CreateRescheduleWindowInput, UpdateRescheduleWindowInput } from '../models/reschedule-window';

export class RescheduleWindowRepository {
  async findAll(status?: RescheduleWindowStatus, ownerId?: string, page = 1, limit = 20): Promise<{ windows: RescheduleWindow[]; total: number }> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;
    
    if (status) {
      conditions.push(`status = $${paramIndex++}`);
      params.push(status);
    }
    if (ownerId) {
      conditions.push(`owner_id = $${paramIndex++}`);
      params.push(ownerId);
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    
    const countRes = await query(`SELECT COUNT(*) FROM reschedule_windows ${whereClause}`, params);
    
    const sql = `SELECT * FROM reschedule_windows ${whereClause} ORDER BY start_time ASC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, (page - 1) * limit);
    
    const res = await query(sql, params);
    return { windows: res.rows as RescheduleWindow[], total: parseInt(countRes.rows[0].count, 10) };
  }

  async findById(id: string): Promise<RescheduleWindow | null> {
    const res = await query('SELECT * FROM reschedule_windows WHERE id = $1', [id]);
    return res.rows[0] as RescheduleWindow || null;
  }

  async create(input: CreateRescheduleWindowInput): Promise<RescheduleWindow> {
    const res = await query(
      `INSERT INTO reschedule_windows (owner_id, owner_name, window_name, start_time, end_time, max_capacity, current_bookings, status, matched_shift_ids, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, 0, $7, $8, NOW(), NOW())
       RETURNING *`,
      [input.owner_id, input.owner_name, input.window_name, input.start_time, input.end_time, input.max_capacity, RescheduleWindowStatus.AVAILABLE, input.matched_shift_ids || []]
    );
    return res.rows[0] as RescheduleWindow;
  }

  async update(id: string, input: UpdateRescheduleWindowInput): Promise<RescheduleWindow | null> {
    const fields: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;
    
    if (input.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      params.push(input.status);
    }
    if (input.max_capacity !== undefined) {
      fields.push(`max_capacity = $${paramIndex++}`);
      params.push(input.max_capacity);
    }
    if (input.matched_shift_ids !== undefined) {
      fields.push(`matched_shift_ids = $${paramIndex++}`);
      params.push(input.matched_shift_ids);
    }
    
    if (fields.length === 0) return this.findById(id);
    
    fields.push(`updated_at = NOW()`);
    params.push(id);
    
    const res = await query(
      `UPDATE reschedule_windows SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    return res.rows[0] as RescheduleWindow || null;
  }

  async findAvailableWindows(startTime: Date, endTime: Date): Promise<RescheduleWindow[]> {
    const res = await query(
      'SELECT * FROM reschedule_windows WHERE status = $1 AND start_time >= $2 AND end_time <= $3 AND current_bookings < max_capacity ORDER BY start_time ASC',
      [RescheduleWindowStatus.AVAILABLE, startTime, endTime]
    );
    return res.rows as RescheduleWindow[];
  }

  async incrementBookings(id: string): Promise<boolean> {
    const res = await query(
      'UPDATE reschedule_windows SET current_bookings = current_bookings + 1, updated_at = NOW() WHERE id = $1 AND current_bookings < max_capacity',
      [id]
    );
    return (res.rowCount ?? 0) > 0;
  }
}
