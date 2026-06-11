import { RescheduleWindowRepository } from '../repositories/reschedule-window-repository';
import { AuditLogRepository } from '../repositories/audit-log-repository';
import { RescheduleWindow, RescheduleWindowStatus, CreateRescheduleWindowInput, UpdateRescheduleWindowInput } from '../models/reschedule-window';

export class RescheduleWindowService {
  constructor(
    private repo: RescheduleWindowRepository,
    private auditRepo: AuditLogRepository
  ) {}

  async list(status?: RescheduleWindowStatus, ownerId?: string, page = 1, limit = 20): Promise<{ windows: RescheduleWindow[]; total: number }> {
    return this.repo.findAll(status, ownerId, page, limit);
  }

  async getById(id: string): Promise<RescheduleWindow | null> {
    return this.repo.findById(id);
  }

  async create(input: CreateRescheduleWindowInput, operatorId = 'system', operatorName = '系统'): Promise<RescheduleWindow> {
    const window = await this.repo.create(input);
    await this.auditRepo.create('create', 'reschedule_window', window.id, operatorId, operatorName, `创建改约窗口 ${window.window_name}`);
    return window;
  }

  async update(id: string, input: UpdateRescheduleWindowInput, operatorId = 'system', operatorName = '系统'): Promise<RescheduleWindow | null> {
    const window = await this.repo.update(id, input);
    if (window) {
      await this.auditRepo.create('update', 'reschedule_window', window.id, operatorId, operatorName, `更新改约窗口 ${window.window_name}`);
    }
    return window;
  }

  async findAvailable(startTime: Date, endTime: Date): Promise<RescheduleWindow[]> {
    return this.repo.findAvailableWindows(startTime, endTime);
  }
}
