import { DeliveryTaskRepository } from '../repositories/delivery-task-repository';
import { FailureReasonRepository } from '../repositories/failure-reason-repository';
import { RescheduleWindowRepository } from '../repositories/reschedule-window-repository';
import { DriverShiftRepository } from '../repositories/driver-shift-repository';
import { DeliveryTask } from '../models/delivery-task';
import { FailureReason } from '../models/failure-reason';
import { RescheduleWindow } from '../models/reschedule-window';
import { DriverShift } from '../models/driver-shift';

export class ExportService {
  constructor(
    private taskRepo: DeliveryTaskRepository,
    private reasonRepo: FailureReasonRepository,
    private windowRepo: RescheduleWindowRepository,
    private shiftRepo: DriverShiftRepository
  ) {}

  async exportTasksToCSV(status?: string): Promise<string> {
    const tasks = await this.taskRepo.findAll(status as any, 1, 10000);
    return this.convertToCSV(tasks.tasks as unknown as Record<string, unknown>[], [
      'id', 'task_no', 'task_name', 'status', 'customer_id', 'customer_name',
      'address', 'driver_id', 'driver_name', 'shift_id', 'scheduled_date', 'created_at', 'updated_at'
    ]);
  }

  async exportReasonsToCSV(category?: string, status?: string): Promise<string> {
    const reasons = await this.reasonRepo.findAll(category as any, status as any, 1, 10000);
    return this.convertToCSV(reasons.reasons as unknown as Record<string, unknown>[], [
      'id', 'category', 'reason_code', 'reason_desc', 'target_type', 'target_id',
      'status', 'suggested_reschedule_strategy', 'created_at', 'updated_at'
    ]);
  }

  async exportWindowsToCSV(status?: string): Promise<string> {
    const windows = await this.windowRepo.findAll(status as any, undefined, 1, 10000);
    return this.convertToCSV(windows.windows as unknown as Record<string, unknown>[], [
      'id', 'owner_id', 'owner_name', 'window_name', 'start_time', 'end_time',
      'max_capacity', 'current_bookings', 'status', 'created_at', 'updated_at'
    ]);
  }

  async exportShiftsToCSV(status?: string): Promise<string> {
    const shifts = await this.shiftRepo.findAll(status as any, undefined, 1, 10000);
    return this.convertToCSV(shifts.shifts as unknown as Record<string, unknown>[], [
      'id', 'shift_no', 'driver_id', 'driver_name', 'time_window_start', 'time_window_end',
      'station_id', 'station_name', 'assigned_task_count', 'completed_task_count',
      'failed_task_count', 'status', 'created_at', 'updated_at'
    ]);
  }

  private convertToCSV<T extends Record<string, unknown>>(data: T[], columns: string[]): string {
    const header = columns.join(',');
    const rows = data.map(row => {
      return columns.map(col => {
        const value = row[col];
        if (value === null || value === undefined) return '';
        const str = String(value);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      }).join(',');
    });
    return [header, ...rows].join('\n');
  }
}
