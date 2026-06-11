import { DeliveryTaskRepository } from '../repositories/delivery-task-repository';
import { FailureReasonRepository } from '../repositories/failure-reason-repository';
import { RescheduleWindowRepository } from '../repositories/reschedule-window-repository';
import { DriverShiftRepository } from '../repositories/driver-shift-repository';
import { SignAttemptRepository } from '../repositories/sign-attempt-repository';
import { DeliveryTaskStatus } from '../models/delivery-task';
import { FailureReasonCategory } from '../models/failure-reason';
import { RescheduleWindowStatus } from '../models/reschedule-window';
import { DriverShiftStatus } from '../models/driver-shift';
import { RiskLevel } from '../models/sign-attempt';

export interface StatisticsSummary {
  delivery_tasks: {
    total: number;
    by_status: Record<string, number>;
    first_success_rate: number;
    reschedule_success_rate: number;
  };
  failure_reasons: {
    total: number;
    by_category: Record<string, number>;
    pending_review_count: number;
  };
  reschedule_windows: {
    total: number;
    available_count: number;
    booked_count: number;
    utilization_rate: number;
  };
  driver_shifts: {
    total: number;
    abnormal_count: number;
    completion_rate: number;
  };
  sign_attempts: {
    total: number;
    by_risk_level: Record<string, number>;
    high_risk_percentage: number;
  };
}

export class StatisticsService {
  constructor(
    private taskRepo: DeliveryTaskRepository,
    private reasonRepo: FailureReasonRepository,
    private windowRepo: RescheduleWindowRepository,
    private shiftRepo: DriverShiftRepository,
    private signRepo: SignAttemptRepository
  ) {}

  async getSummary(): Promise<StatisticsSummary> {
    const tasks = await this.taskRepo.findAll();
    const reasons = await this.reasonRepo.findAll();
    const windows = await this.windowRepo.findAll();
    const shifts = await this.shiftRepo.findAll();
    const signs = await this.signRepo.findAll();

    const taskByStatus: Record<string, number> = {};
    tasks.tasks.forEach(t => {
      taskByStatus[t.status] = (taskByStatus[t.status] || 0) + 1;
    });

    const deliveredCount = taskByStatus[DeliveryTaskStatus.DELIVERED] || 0;
    const rescheduledCount = taskByStatus[DeliveryTaskStatus.RESCHEDULED] || 0;
    const firstSuccessRate = tasks.total > 0 ? (deliveredCount / tasks.total) * 100 : 0;
    const rescheduleSuccessRate = (deliveredCount + rescheduledCount) > 0 
      ? (deliveredCount / (deliveredCount + rescheduledCount)) * 100 
      : 0;

    const reasonByCategory: Record<string, number> = {};
    reasons.reasons.forEach(r => {
      reasonByCategory[r.category] = (reasonByCategory[r.category] || 0) + 1;
    });

    const pendingReviewCount = reasons.reasons.filter(r => r.status === 'pending_review').length;

    const availableWindows = windows.windows.filter(w => w.status === RescheduleWindowStatus.AVAILABLE).length;
    const bookedWindows = windows.windows.filter(w => w.status === RescheduleWindowStatus.BOOKED).length;
    const totalCapacity = windows.windows.reduce((sum, w) => sum + w.max_capacity, 0);
    const totalBookings = windows.windows.reduce((sum, w) => sum + w.current_bookings, 0);
    const utilizationRate = totalCapacity > 0 ? (totalBookings / totalCapacity) * 100 : 0;

    const abnormalShifts = shifts.shifts.filter(s => s.status === DriverShiftStatus.ABNORMAL).length;
    const completedShifts = shifts.shifts.filter(s => s.status === DriverShiftStatus.COMPLETED).length;
    const completionRate = shifts.total > 0 ? (completedShifts / shifts.total) * 100 : 0;

    const signByRisk: Record<string, number> = {};
    signs.attempts.forEach(s => {
      signByRisk[s.risk_level] = (signByRisk[s.risk_level] || 0) + 1;
    });

    const highRiskCount = (signByRisk[RiskLevel.HIGH] || 0) + (signByRisk[RiskLevel.CRITICAL] || 0);
    const highRiskPercentage = signs.total > 0 ? (highRiskCount / signs.total) * 100 : 0;

    return {
      delivery_tasks: {
        total: tasks.total,
        by_status: taskByStatus,
        first_success_rate: Math.round(firstSuccessRate * 100) / 100,
        reschedule_success_rate: Math.round(rescheduleSuccessRate * 100) / 100,
      },
      failure_reasons: {
        total: reasons.total,
        by_category: reasonByCategory,
        pending_review_count: pendingReviewCount,
      },
      reschedule_windows: {
        total: windows.total,
        available_count: availableWindows,
        booked_count: bookedWindows,
        utilization_rate: Math.round(utilizationRate * 100) / 100,
      },
      driver_shifts: {
        total: shifts.total,
        abnormal_count: abnormalShifts,
        completion_rate: Math.round(completionRate * 100) / 100,
      },
      sign_attempts: {
        total: signs.total,
        by_risk_level: signByRisk,
        high_risk_percentage: Math.round(highRiskPercentage * 100) / 100,
      },
    };
  }
}
