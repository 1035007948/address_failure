import { DeliveryTaskRepository } from '../repositories/delivery-task-repository';
import { FailureReasonRepository } from '../repositories/failure-reason-repository';
import { RescheduleWindowRepository } from '../repositories/reschedule-window-repository';
import { DriverShiftRepository } from '../repositories/driver-shift-repository';
import { CustomerNoteRepository } from '../repositories/customer-note-repository';
import { SignAttemptRepository } from '../repositories/sign-attempt-repository';
import { ReviewTagRepository } from '../repositories/review-tag-repository';
import { AuditLogRepository } from '../repositories/audit-log-repository';
import { RuleConfigRepository } from '../repositories/rule-config-repository';

export interface AppServices {
  deliveryTaskService: DeliveryTaskService;
  failureReasonService: FailureReasonService;
  rescheduleWindowService: RescheduleWindowService;
  driverShiftService: DriverShiftService;
  customerNoteService: CustomerNoteService;
  signAttemptService: SignAttemptService;
  reviewTagService: ReviewTagService;
  auditLogService: AuditLogService;
  ruleConfigService: RuleConfigService;
  calculationService: CalculationService;
  statisticsService: StatisticsService;
  exportService: ExportService;
}

import { DeliveryTaskService } from './delivery-task-service';
import { FailureReasonService } from './failure-reason-service';
import { RescheduleWindowService } from './reschedule-window-service';
import { DriverShiftService } from './driver-shift-service';
import { CustomerNoteService } from './customer-note-service';
import { SignAttemptService } from './sign-attempt-service';
import { ReviewTagService } from './review-tag-service';
import { AuditLogService } from './audit-log-service';
import { RuleConfigService } from './rule-config-service';
import { CalculationService } from './calculation-service';
import { StatisticsService } from './statistics-service';
import { ExportService } from './export-service';

export function createServices(): AppServices {
  const deliveryTaskRepo = new DeliveryTaskRepository();
  const failureReasonRepo = new FailureReasonRepository();
  const rescheduleWindowRepo = new RescheduleWindowRepository();
  const driverShiftRepo = new DriverShiftRepository();
  const customerNoteRepo = new CustomerNoteRepository();
  const signAttemptRepo = new SignAttemptRepository();
  const reviewTagRepo = new ReviewTagRepository();
  const auditLogRepo = new AuditLogRepository();
  const ruleConfigRepo = new RuleConfigRepository();

  return {
    deliveryTaskService: new DeliveryTaskService(deliveryTaskRepo, auditLogRepo),
    failureReasonService: new FailureReasonService(failureReasonRepo, auditLogRepo),
    rescheduleWindowService: new RescheduleWindowService(rescheduleWindowRepo, auditLogRepo),
    driverShiftService: new DriverShiftService(driverShiftRepo, auditLogRepo),
    customerNoteService: new CustomerNoteService(customerNoteRepo, auditLogRepo),
    signAttemptService: new SignAttemptService(signAttemptRepo, auditLogRepo),
    reviewTagService: new ReviewTagService(reviewTagRepo, auditLogRepo),
    auditLogService: new AuditLogService(auditLogRepo),
    ruleConfigService: new RuleConfigService(ruleConfigRepo, auditLogRepo),
    calculationService: new CalculationService(deliveryTaskRepo, failureReasonRepo, signAttemptRepo, reviewTagRepo),
    statisticsService: new StatisticsService(deliveryTaskRepo, failureReasonRepo, rescheduleWindowRepo, driverShiftRepo, signAttemptRepo),
    exportService: new ExportService(deliveryTaskRepo, failureReasonRepo, rescheduleWindowRepo, driverShiftRepo),
  };
}
