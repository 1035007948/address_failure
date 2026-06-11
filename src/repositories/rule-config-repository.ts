import { query } from '../db/connection';

export interface RuleConfig {
  id: string;
  rule_key: string;
  rule_name: string;
  rule_desc: string;
  rule_type: string;
  is_enabled: boolean;
  config_json: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
}

export class RuleConfigRepository {
  async findAll(): Promise<RuleConfig[]> {
    const res = await query('SELECT * FROM rule_configs ORDER BY rule_key ASC');
    return res.rows as RuleConfig[];
  }

  async findById(id: string): Promise<RuleConfig | null> {
    const res = await query('SELECT * FROM rule_configs WHERE id = $1', [id]);
    return res.rows[0] as RuleConfig || null;
  }

  async findByKey(ruleKey: string): Promise<RuleConfig | null> {
    const res = await query('SELECT * FROM rule_configs WHERE rule_key = $1', [ruleKey]);
    return res.rows[0] as RuleConfig || null;
  }

  async update(id: string, updates: { is_enabled?: boolean; config_json?: Record<string, unknown> }): Promise<RuleConfig | null> {
    const fields: string[] = [];
    const params: unknown[] = [];
    let paramIndex = 1;
    
    if (updates.is_enabled !== undefined) {
      fields.push(`is_enabled = $${paramIndex++}`);
      params.push(updates.is_enabled);
    }
    if (updates.config_json !== undefined) {
      fields.push(`config_json = $${paramIndex++}`);
      params.push(JSON.stringify(updates.config_json));
    }
    
    if (fields.length === 0) return this.findById(id);
    
    fields.push(`updated_at = NOW()`);
    params.push(id);
    
    const res = await query(
      `UPDATE rule_configs SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    return res.rows[0] as RuleConfig || null;
  }

  async upsert(ruleKey: string, ruleName: string, ruleDesc: string, ruleType: string, isEnabled: boolean, configJson: Record<string, unknown>): Promise<RuleConfig> {
    const res = await query(
      `INSERT INTO rule_configs (rule_key, rule_name, rule_desc, rule_type, is_enabled, config_json, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
       ON CONFLICT (rule_key) DO UPDATE SET rule_name = $2, rule_desc = $3, rule_type = $4, is_enabled = $5, config_json = $6, updated_at = NOW()
       RETURNING *`,
      [ruleKey, ruleName, ruleDesc, ruleType, isEnabled, JSON.stringify(configJson)]
    );
    return res.rows[0] as RuleConfig;
  }
}
