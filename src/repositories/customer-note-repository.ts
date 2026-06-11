import { query } from '../db/connection';
import { CustomerNote, CustomerNoteStatus, CreateCustomerNoteInput } from '../models/customer-note';

export class CustomerNoteRepository {
  async findByCustomerId(customerId: string, page = 1, limit = 50): Promise<{ notes: CustomerNote[]; total: number }> {
    const countRes = await query('SELECT COUNT(*) FROM customer_notes WHERE customer_id = $1', [customerId]);
    const res = await query(
      'SELECT * FROM customer_notes WHERE customer_id = $1 AND status != $2 ORDER BY created_at DESC LIMIT $3 OFFSET $4',
      [customerId, CustomerNoteStatus.DELETED, limit, (page - 1) * limit]
    );
    return { notes: res.rows as CustomerNote[], total: parseInt(countRes.rows[0].count, 10) };
  }

  async findByTaskId(taskId: string): Promise<CustomerNote[]> {
    const res = await query(
      'SELECT * FROM customer_notes WHERE task_id = $1 AND status != $2 ORDER BY created_at DESC',
      [taskId, CustomerNoteStatus.DELETED]
    );
    return res.rows as CustomerNote[];
  }

  async create(input: CreateCustomerNoteInput): Promise<CustomerNote> {
    const res = await query(
      `INSERT INTO customer_notes (customer_id, customer_name, task_id, note_content, note_type, status, created_by, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
       RETURNING *`,
      [input.customer_id, input.customer_name, input.task_id, input.note_content, input.note_type, CustomerNoteStatus.ACTIVE, input.created_by]
    );
    return res.rows[0] as CustomerNote;
  }

  async archive(id: string): Promise<CustomerNote | null> {
    const res = await query(
      'UPDATE customer_notes SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [CustomerNoteStatus.ARCHIVED, id]
    );
    return res.rows[0] as CustomerNote || null;
  }
}
