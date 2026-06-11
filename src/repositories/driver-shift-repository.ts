import { query } from '../db/connection';
import { DriverShift, DriverShiftStatus, CreateDriverShiftInput, UpdateDriverShiftInput } from '../models/driver-shift';

export class DriverShiftRepository {
  async findAll(status?: DriverShiftStatus, stationId?: string, page = 1, limit = 20): Promise<{ shifts: DriverShift[]; total: number }> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;
    
    if (status) {
      conditions.push(`status = $${paramIndex++}`);
      params.push(status);
    }
    if (stationId) {
      conditions.push(`station_id = $${paramIndex++}`);
      params.push(stationId);
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    
    const countRes = await query(`SELECT COUNT(*) FROM driver_shifts ${whereClause}`, params);
    
    const sql = `SELECT * FROM driver_shifts ${whereClause} ORDER BY time_window_start DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, (page - 1) * limit);
    
    const res = await query(sql, params);
    return { shifts: res.rows as DriverShift[], total: parseInt(countRes.rows[0].count, 10) };
  }

  async findById(id: string): Promise<DriverShift | null> {
    const res = await query('SELECT * FROM driver_shifts WHERE id = $1', [id]);
    return res.rows[0] as DriverShift || null;
  }

  async findByDriverId(driverId: string): Promise<DriverShift[]> {
    const res = await query('SELECT * FROM driver_shifts WHERE driver_id = $1 ORDER BY time_window_start DESC', [driverId]);
    return res.rows as DriverShift[];
  }

  async create(input: CreateDriverShiftInput): Promise<DriverShift> {
    const res = await query(
      `INSERT INTO driver_shifts (shift_no, driver_id, driver_name, time_window_start, time_window_end, station_id, station_name, assigned_task_count, completed_task_count, failed_task_count, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 0, 0, 0, $8, NOW(), NOW())
       RETURNING *`,
      [input.shift_no, input.driver_id, input.driver_name, input.time_window_start, input.time_window_end, input.station_id, input.station_name, DriverShiftStatus.SCHEDULED]
    );
    return res.rows[0] as DriverShift;
  }

  async update(id: string, input: UpdateDriverShiftInput): Promise<DriverShift | null> {
    const fields: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;
    
    if (input.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      params.push(input.status);
    }
    if (input.assigned_task_count !== undefined) {
      fields.push(`assigned_task_count = $${paramIndex++}`);
      params.push(input.assigned_task_count);
    }
    if (input.completed_task_count !== undefined) {
      fields.push(`completed_task_count = $${paramIndex++}`);
      params.push(input.completed_task_count);
    }
    if (input.failed_task_count !== undefined) {
      fields.push(`failed_task_count = $${paramIndex++}`);
      params.push(input.failed_task_count);
    }
    
    if (fields.length === 0) return this.findById(id);
    
    fields.push(`updated_at = NOW()`);
    params.push(id);
    
    const res = await query(
      `UPDATE driver_shifts SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    return res.rows[0] as DriverShift || null;
  }

  async getAbnormalAggregates(): Promise<Array<{ station_id: string; station_name: string; abnormal_count: number; total_shifts: number }>> {
    const res = await query(
      `SELECT station_id, station_name, 
              COUNT(*) FILTER (WHERE status = 'abnormal') as abnormal_count,
              COUNT(*) as total_shifts
       FROM driver_shifts 
       GROUP BY station_id, station_name 
       ORDER BY abnormal_count DESC`
    );
    return res.rows;
  }
}
