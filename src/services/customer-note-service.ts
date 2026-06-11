import { CustomerNoteRepository } from '../repositories/customer-note-repository';
import { AuditLogRepository } from '../repositories/audit-log-repository';
import { CustomerNote, CreateCustomerNoteInput } from '../models/customer-note';

export class CustomerNoteService {
  constructor(
    private repo: CustomerNoteRepository,
    private auditRepo: AuditLogRepository
  ) {}

  async getHistory(customerId: string, page = 1, limit = 50): Promise<{ notes: CustomerNote[]; total: number }> {
    return this.repo.findByCustomerId(customerId, page, limit);
  }

  async getByTaskId(taskId: string): Promise<CustomerNote[]> {
    return this.repo.findByTaskId(taskId);
  }

  async create(input: CreateCustomerNoteInput): Promise<CustomerNote> {
    const note = await this.repo.create(input);
    await this.auditRepo.create('create', 'customer_note', note.id, input.created_by, input.customer_name, `创建客户备注`);
    return note;
  }

  async archive(id: string, operatorId = 'system', operatorName = '系统'): Promise<CustomerNote | null> {
    const note = await this.repo.archive(id);
    if (note) {
      await this.auditRepo.create('archive', 'customer_note', note.id, operatorId, operatorName, `归档客户备注`);
    }
    return note;
  }
}
