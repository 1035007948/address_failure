import { SignAttemptRepository } from '../repositories/sign-attempt-repository';
import { AuditLogRepository } from '../repositories/audit-log-repository';
import { SignAttempt, RiskLevel, SignAttemptStatus, CreateSignAttemptInput, UpdateSignAttemptInput } from '../models/sign-attempt';

export class SignAttemptService {
  constructor(
    private repo: SignAttemptRepository,
    private auditRepo: AuditLogRepository
  ) {}

  async list(riskLevel?: RiskLevel, status?: SignAttemptStatus, page = 1, limit = 20): Promise<{ attempts: SignAttempt[]; total: number }> {
    return this.repo.findAll(riskLevel, status, page, limit);
  }

  async getById(id: string): Promise<SignAttempt | null> {
    return this.repo.findById(id);
  }

  async create(input: CreateSignAttemptInput, operatorId = 'system', operatorName = '系统'): Promise<SignAttempt> {
    const attempt = await this.repo.create(input);
    await this.auditRepo.create('create', 'sign_attempt', attempt.id, operatorId, operatorName, `创建签收尝试记录`);
    return attempt;
  }

  async processConclusion(id: string, input: UpdateSignAttemptInput, operatorId = 'system', operatorName = '系统'): Promise<SignAttempt | null> {
    const attempt = await this.repo.updateConclusion(id, input);
    if (attempt) {
      await this.auditRepo.create('process_conclusion', 'sign_attempt', attempt.id, operatorId, operatorName, `处理签收结论: ${input.conclusion}`);
    }
    return attempt;
  }
}
