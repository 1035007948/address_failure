import { FailureReasonRepository } from '../repositories/failure-reason-repository';
import { AuditLogRepository } from '../repositories/audit-log-repository';
import { FailureReason, FailureReasonCategory, FailureReasonStatus, CreateFailureReasonInput, BatchImportFailureReasonInput } from '../models/failure-reason';

export class FailureReasonService {
  constructor(
    private repo: FailureReasonRepository,
    private auditRepo: AuditLogRepository
  ) {}

  async list(category?: FailureReasonCategory, status?: FailureReasonStatus, page = 1, limit = 20): Promise<{ reasons: FailureReason[]; total: number }> {
    return this.repo.findAll(category, status, page, limit);
  }

  async getById(id: string): Promise<FailureReason | null> {
    return this.repo.findById(id);
  }

  async create(input: CreateFailureReasonInput, operatorId = 'system', operatorName = '系统'): Promise<FailureReason> {
    const reason = await this.repo.create(input);
    await this.auditRepo.create('create', 'failure_reason', reason.id, operatorId, operatorName, `创建失败原因 ${reason.reason_code}`);
    return reason;
  }

  async batchImport(input: BatchImportFailureReasonInput, operatorId = 'system', operatorName = '系统'): Promise<FailureReason[]> {
    const reasons = await this.repo.batchCreate(input.reasons);
    await this.auditRepo.create('batch_import', 'failure_reason', 'batch', operatorId, operatorName, `批量导入 ${reasons.length} 条失败原因`);
    return reasons;
  }

  async review(id: string, status: FailureReasonStatus, operatorId = 'system', operatorName = '系统'): Promise<FailureReason | null> {
    if (status !== FailureReasonStatus.CONFIRMED && status !== FailureReasonStatus.REJECTED && status !== FailureReasonStatus.APPEALED) {
      throw new Error('复核状态必须是 confirmed、rejected 或 appealed');
    }
    const reason = await this.repo.updateStatus(id, status);
    if (reason) {
      await this.auditRepo.create('review', 'failure_reason', reason.id, operatorId, operatorName, `复核失败原因: ${status}`);
    }
    return reason;
  }
}
