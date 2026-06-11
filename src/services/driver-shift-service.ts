import { DriverShiftRepository } from '../repositories/driver-shift-repository';
import { AuditLogRepository } from '../repositories/audit-log-repository';
import { DriverShift, DriverShiftStatus, CreateDriverShiftInput, UpdateDriverShiftInput } from '../models/driver-shift';

export class DriverShiftService {
  constructor(
    private repo: DriverShiftRepository,
    private auditRepo: AuditLogRepository
  ) {}

  async list(status?: DriverShiftStatus, stationId?: string, page = 1, limit = 20): Promise<{ shifts: DriverShift[]; total: number }> {
    return this.repo.findAll(status, stationId, page, limit);
  }

  async getById(id: string): Promise<DriverShift | null> {
    return this.repo.findById(id);
  }

  async getByDriverId(driverId: string): Promise<DriverShift[]> {
    return this.repo.findByDriverId(driverId);
  }

  async create(input: CreateDriverShiftInput, operatorId = 'system', operatorName = '系统'): Promise<DriverShift> {
    const shift = await this.repo.create(input);
    await this.auditRepo.create('create', 'driver_shift', shift.id, operatorId, operatorName, `创建司机班次 ${shift.shift_no}`);
    return shift;
  }

  async update(id: string, input: UpdateDriverShiftInput, operatorId = 'system', operatorName = '系统'): Promise<DriverShift | null> {
    const shift = await this.repo.update(id, input);
    if (shift) {
      await this.auditRepo.create('update', 'driver_shift', shift.id, operatorId, operatorName, `更新司机班次 ${shift.shift_no}`);
    }
    return shift;
  }

  async getAbnormalAggregates(): Promise<Array<{ station_id: string; station_name: string; abnormal_count: number; total_shifts: number }>> {
    return this.repo.getAbnormalAggregates();
  }
}
