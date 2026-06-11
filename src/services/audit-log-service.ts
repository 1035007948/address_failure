import { AuditLogRepository, AuditLog } from '../repositories/audit-log-repository';

export class AuditLogService {
  constructor(private repo: AuditLogRepository) {}

  async list(entityType?: string, entityId?: string, page = 1, limit = 50): Promise<{ logs: AuditLog[]; total: number }> {
    if (entityType) {
      return this.repo.findByEntityType(entityType, entityId, page, limit);
    }
    return this.repo.findAll(page, limit);
  }
}
