import { DeliveryTaskRepository } from '../repositories/delivery-task-repository';
import { FailureReasonRepository } from '../repositories/failure-reason-repository';
import { SignAttemptRepository } from '../repositories/sign-attempt-repository';
import { ReviewTagRepository } from '../repositories/review-tag-repository';
import { DeliveryTask, DeliveryTaskStatus } from '../models/delivery-task';
import { FailureReasonCategory } from '../models/failure-reason';

export interface FailureRecurrenceResult {
  customer_id: string;
  customer_name: string;
  address: string;
  driver_id: string;
  driver_name: string;
  total_attempts: number;
  failure_count: number;
  failure_recurrence_rate: number;
  first_success_rate: number;
  primary_failure_category: string;
  address_correction_suggestion: string;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  hit_reasons: string[];
}

export interface FirstDeliveryScoreResult {
  task_id: string;
  task_no: string;
  score: number;
  score_factors: string[];
  recommendation: string;
}

export class CalculationService {
  constructor(
    private taskRepo: DeliveryTaskRepository,
    private reasonRepo: FailureReasonRepository,
    private signRepo: SignAttemptRepository,
    private tagRepo: ReviewTagRepository
  ) {}

  async calculateFailureRecurrenceRate(days = 30): Promise<FailureRecurrenceResult[]> {
    const allTasks = await this.taskRepo.findAll();
    const addressMap = new Map<string, DeliveryTask[]>();
    
    for (const task of allTasks.tasks) {
      const key = `${task.customer_id}-${task.address}-${task.driver_id}`;
      if (!addressMap.has(key)) {
        addressMap.set(key, []);
      }
      addressMap.get(key)!.push(task);
    }

    const results: FailureRecurrenceResult[] = [];

    for (const [key, tasks] of addressMap.entries()) {
      if (tasks.length < 2) continue;

      const failureTasks = tasks.filter(t => t.status === DeliveryTaskStatus.FAILED || t.status === DeliveryTaskStatus.RETURNED);
      const failureCount = failureTasks.length;
      const totalCount = tasks.length;
      const recurrenceRate = totalCount > 0 ? (failureCount / totalCount) * 100 : 0;
      
      const firstAttemptSuccess = tasks.filter(t => t.status === DeliveryTaskStatus.DELIVERED).length;
      const firstSuccessRate = totalCount > 0 ? (firstAttemptSuccess / totalCount) * 100 : 0;

      let primaryCategory = 'unknown';
      if (failureTasks.length > 0) {
        const categoryCount: Record<string, number> = {};
        for (const ft of failureTasks) {
          if (ft.failure_reason_id) {
            const reason = await this.reasonRepo.findById(ft.failure_reason_id);
            if (reason) {
              categoryCount[reason.category] = (categoryCount[reason.category] || 0) + 1;
            }
          }
        }
        primaryCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0] || 'unknown';
      }

      const addressCorrectionSuggestion = this.generateAddressCorrectionSuggestion(tasks, primaryCategory);
      const riskLevel = this.calculateRiskLevel(recurrenceRate, failureCount);
      const hitReasons = this.generateHitReasons(recurrenceRate, failureCount, primaryCategory, tasks);

      const [customerId, customerName, driverId] = key.split('-');
      const driverName = tasks[0].driver_name;

      results.push({
        customer_id: customerId,
        customer_name: customerName,
        address: tasks[0].address,
        driver_id: driverId,
        driver_name: driverName,
        total_attempts: totalCount,
        failure_count: failureCount,
        failure_recurrence_rate: Math.round(recurrenceRate * 100) / 100,
        first_success_rate: Math.round(firstSuccessRate * 100) / 100,
        primary_failure_category: primaryCategory,
        address_correction_suggestion: addressCorrectionSuggestion,
        risk_level: riskLevel,
        hit_reasons: hitReasons,
      });
    }

    return results.sort((a, b) => b.failure_recurrence_rate - a.failure_recurrence_rate);
  }

  async calculateFirstDeliveryScore(taskId: string): Promise<FirstDeliveryScoreResult | null> {
    const task = await this.taskRepo.findById(taskId);
    if (!task) return null;

    let score = 100;
    const scoreFactors: string[] = [];

    const signAttempts = await this.signRepo.findByAddress(task.address);
    const highRiskAttempts = signAttempts.filter(a => a.risk_level === 'high' || a.risk_level === 'critical');
    
    if (highRiskAttempts.length > 0) {
      score -= highRiskAttempts.length * 15;
      scoreFactors.push(`该地址存在 ${highRiskAttempts.length} 次高风险签收尝试，扣 ${highRiskAttempts.length * 15} 分`);
    }

    const failureReasons = await this.reasonRepo.findByTarget('delivery_task', taskId);
    const addressReasons = failureReasons.filter(r => r.category === FailureReasonCategory.ADDRESS);
    if (addressReasons.length > 0) {
      score -= addressReasons.length * 20;
      scoreFactors.push(`存在 ${addressReasons.length} 条地址原因失败记录，扣 ${addressReasons.length * 20} 分`);
    }

    const customerReasons = failureReasons.filter(r => r.category === FailureReasonCategory.CUSTOMER);
    if (customerReasons.length > 0) {
      score -= customerReasons.length * 10;
      scoreFactors.push(`存在 ${customerReasons.length} 条客户原因失败记录，扣 ${customerReasons.length * 10} 分`);
    }

    score = Math.max(0, score);

    let recommendation = '';
    if (score >= 80) {
      recommendation = '首次配送成功率较高，按正常流程安排';
    } else if (score >= 60) {
      recommendation = '建议提前联系客户确认地址和在家时间';
    } else if (score >= 40) {
      recommendation = '建议安排经验丰富的司机，并提前一天确认';
    } else {
      recommendation = '高风险地址，建议安排专人跟进或考虑自提点投递';
    }

    return {
      task_id: taskId,
      task_no: task.task_no,
      score,
      score_factors: scoreFactors,
      recommendation,
    };
  }

  private generateAddressCorrectionSuggestion(tasks: DeliveryTask[], category: string): string {
    if (category === FailureReasonCategory.ADDRESS) {
      return '建议核实地址信息，补充楼栋号、单元号或门牌号，联系客户确认详细地址';
    }
    if (category === FailureReasonCategory.CUSTOMER) {
      return '建议与客户确认最佳配送时段，更新客户偏好备注';
    }
    if (category === FailureReasonCategory.DRIVER) {
      return '建议调整配送路线或更换负责司机';
    }
    if (category === FailureReasonCategory.STATION) {
      return '建议站点优化分拣流程或调整出库时间';
    }
    return '暂无修正建议';
  }

  private calculateRiskLevel(recurrenceRate: number, failureCount: number): 'low' | 'medium' | 'high' | 'critical' {
    if (recurrenceRate >= 75 || failureCount >= 4) return 'critical';
    if (recurrenceRate >= 50 || failureCount >= 3) return 'high';
    if (recurrenceRate >= 25 || failureCount >= 2) return 'medium';
    return 'low';
  }

  private generateHitReasons(recurrenceRate: number, failureCount: number, category: string, tasks: DeliveryTask[]): string[] {
    const reasons: string[] = [];
    if (recurrenceRate >= 50) {
      reasons.push(`失败复发率 ${recurrenceRate.toFixed(1)}% 超过 50% 阈值`);
    }
    if (failureCount >= 3) {
      reasons.push(`连续失败 ${failureCount} 次，触发自动地址修正建议`);
    }
    if (category === FailureReasonCategory.ADDRESS) {
      reasons.push('主要失败原因为地址问题，需要地址信息修正');
    }
    if (tasks.length > 1) {
      const dateRange = tasks.length;
      reasons.push(`近 30 天内相同客户、地址和司机组合共 ${dateRange} 次配送记录`);
    }
    return reasons;
  }
}
