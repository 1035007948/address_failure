import { query } from '../db/connection';
import { ReviewTag, ReviewTagStatus, CreateReviewTagInput, UpdateReviewTagInput } from '../models/review-tag';

export class ReviewTagRepository {
  async findAll(status?: ReviewTagStatus, category?: string, page = 1, limit = 20): Promise<{ tags: ReviewTag[]; total: number }> {
    const conditions: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;
    
    if (status) {
      conditions.push(`status = $${paramIndex++}`);
      params.push(status);
    }
    if (category) {
      conditions.push(`tag_category = $${paramIndex++}`);
      params.push(category);
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    
    const countRes = await query(`SELECT COUNT(*) FROM review_tags ${whereClause}`, params);
    
    const sql = `SELECT * FROM review_tags ${whereClause} ORDER BY hit_count DESC, updated_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    params.push(limit, (page - 1) * limit);
    
    const res = await query(sql, params);
    return { tags: res.rows as ReviewTag[], total: parseInt(countRes.rows[0].count, 10) };
  }

  async findById(id: string): Promise<ReviewTag | null> {
    const res = await query('SELECT * FROM review_tags WHERE id = $1', [id]);
    return res.rows[0] as ReviewTag || null;
  }

  async create(input: CreateReviewTagInput): Promise<ReviewTag> {
    const res = await query(
      `INSERT INTO review_tags (tag_name, tag_category, related_batch_id, description, hit_count, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 0, $5, NOW(), NOW())
       RETURNING *`,
      [input.tag_name, input.tag_category, input.related_batch_id || null, input.description, ReviewTagStatus.ACTIVE]
    );
    return res.rows[0] as ReviewTag;
  }

  async update(id: string, input: UpdateReviewTagInput): Promise<ReviewTag | null> {
    const fields: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;
    
    if (input.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      params.push(input.status);
    }
    if (input.description !== undefined) {
      fields.push(`description = $${paramIndex++}`);
      params.push(input.description);
    }
    
    if (fields.length === 0) return this.findById(id);
    
    fields.push(`updated_at = NOW()`);
    params.push(id);
    
    const res = await query(
      `UPDATE review_tags SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    return res.rows[0] as ReviewTag || null;
  }

  async incrementHitCount(id: string): Promise<boolean> {
    const res = await query(
      'UPDATE review_tags SET hit_count = hit_count + 1, updated_at = NOW() WHERE id = $1',
      [id]
    );
    return (res.rowCount ?? 0) > 0;
  }

  async findByBatchId(batchId: string): Promise<ReviewTag[]> {
    const res = await query('SELECT * FROM review_tags WHERE related_batch_id = $1 ORDER BY hit_count DESC', [batchId]);
    return res.rows as ReviewTag[];
  }
}
