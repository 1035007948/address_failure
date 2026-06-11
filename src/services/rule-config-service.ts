import { RuleConfigRepository, RuleConfig } from '../repositories/rule-config-repository';
import { AuditLogRepository } from '../repositories/audit-log-repository';

export class RuleConfigService {
  constructor(
    private repo: RuleConfigRepository,
    private auditRepo: AuditLogRepository
  ) {}

  async list(): Promise<RuleConfig[]> {
    return this.repo.findAll();
  }

  async getById(id: string): Promise<RuleConfig | null> {
    return this.repo.findById(id);
  }

  async update(id: string, updates: { is_enabled?: boolean; config_json?: Record<string, unknown> }, operatorId = 'system', operatorName = '系统'): Promise<RuleConfig | null> {
    const rule = await this.repo.update(id, updates);
    if (rule) {
      await this.auditRepo.create('update', 'rule_config', rule.id, operatorId, operatorName, `更新规则配置 ${rule.rule_key}`);
    }
    return rule;
  }

  async toggle(id: string, operatorId = 'system', operatorName = '系统'): Promise<RuleConfig | null> {
    const rule = await this.repo.findById(id);
    if (!rule) return null;
    return this.update(id, { is_enabled: !rule.is_enabled }, operatorId, operatorName);
  }
}
