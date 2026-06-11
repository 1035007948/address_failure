import { DeliveryTaskRepository } from '../repositories/delivery-task-repository';
import { AuditLogRepository } from '../repositories/audit-log-repository';
import { DeliveryTask, DeliveryTaskStatus, CreateDeliveryTaskInput, UpdateDeliveryTaskInput } from '../models/delivery-task';

export class DeliveryTaskService {
  constructor(
    private repo: DeliveryTaskRepository,
    private auditRepo: AuditLogRepository
  ) {}

  async list(status?: DeliveryTaskStatus, page = 1, limit = 20): Promise<{ tasks: DeliveryTask[]; total: number }> {
    return this.repo.findAll(status, page, limit);
  }

  async getById(id: string): Promise<DeliveryTask | null> {
    return this.repo.findById(id);
  }

  async create(input: CreateDeliveryTaskInput, operatorId = 'system', operatorName = '系统'): Promise<DeliveryTask> {
    const task = await this.repo.create(input);
    await this.auditRepo.create('create', 'delivery_task', task.id, operatorId, operatorName, `创建配送任务 ${task.task_no}`);
    return task;
  }

  async update(id: string, input: UpdateDeliveryTaskInput, operatorId = 'system', operatorName = '系统'): Promise<DeliveryTask | null> {
    const task = await this.repo.update(id, input);
    if (task) {
      await this.auditRepo.create('update', 'delivery_task', task.id, operatorId, operatorName, `更新配送任务 ${task.task_no}, 状态: ${task.status}`);
    }
    return task;
  }

  async transitionStatus(id: string, fromStatus: DeliveryTaskStatus, toStatus: DeliveryTaskStatus, operatorId = 'system', operatorName = '系统'): Promise<DeliveryTask | null> {
    const validTransitions: Record<DeliveryTaskStatus, DeliveryTaskStatus[]> = {
      [DeliveryTaskStatus.PENDING]: [DeliveryTaskStatus.IN_TRANSIT, DeliveryTaskStatus.CLOSED],
      [DeliveryTaskStatus.IN_TRANSIT]: [DeliveryTaskStatus.DELIVERED, DeliveryTaskStatus.FAILED],
      [DeliveryTaskStatus.DELIVERED]: [],
      [DeliveryTaskStatus.FAILED]: [DeliveryTaskStatus.RESCHEDULED, DeliveryTaskStatus.RETURNED],
      [DeliveryTaskStatus.RESCHEDULED]: [DeliveryTaskStatus.IN_TRANSIT, DeliveryTaskStatus.CLOSED],
      [DeliveryTaskStatus.RETURNED]: [DeliveryTaskStatus.CLOSED],
      [DeliveryTaskStatus.CLOSED]: [],
    };

    const allowedTargets = validTransitions[fromStatus] || [];
    if (!allowedTargets.includes(toStatus)) {
      throw new Error(`不允许从 ${fromStatus} 流转到 ${toStatus}`);
    }

    const task = await this.repo.transitionStatus(id, fromStatus, toStatus);
    if (task) {
      await this.auditRepo.create('transition', 'delivery_task', task.id, operatorId, operatorName, `状态流转: ${fromStatus} -> ${toStatus}`);
    }
    return task;
  }
}
