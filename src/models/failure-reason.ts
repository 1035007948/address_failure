export enum FailureReasonCategory {
  CUSTOMER = 'customer',
  ADDRESS = 'address',
  DRIVER = 'driver',
  STATION = 'station',
}

export enum FailureReasonStatus {
  PENDING_REVIEW = 'pending_review',
  CONFIRMED = 'confirmed',
  REJECTED = 'rejected',
  APPEALED = 'appealed',
}

export interface FailureReason {
  id: string;
  category: FailureReasonCategory;
  reason_code: string;
  reason_desc: string;
  target_type: string;
  target_id: string;
  status: FailureReasonStatus;
  suggested_reschedule_strategy: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateFailureReasonInput {
  category: FailureReasonCategory;
  reason_code: string;
  reason_desc: string;
  target_type: string;
  target_id: string;
  suggested_reschedule_strategy?: string;
}

export interface BatchImportFailureReasonInput {
  reasons: CreateFailureReasonInput[];
}
