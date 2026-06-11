export enum RiskLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum SignAttemptStatus {
  ATTEMPTED = 'attempted',
  SUCCESS = 'success',
  FAILED = 'failed',
  PENDING_REVIEW = 'pending_review',
}

export interface SignAttempt {
  id: string;
  task_id: string;
  task_no: string;
  customer_id: string;
  address: string;
  risk_level: RiskLevel;
  attempt_count: number;
  status: SignAttemptStatus;
  conclusion: string | null;
  handler_id: string | null;
  handled_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface CreateSignAttemptInput {
  task_id: string;
  task_no: string;
  customer_id: string;
  address: string;
  risk_level: RiskLevel;
  attempt_count: number;
}

export interface UpdateSignAttemptInput {
  status?: SignAttemptStatus;
  conclusion?: string;
  handler_id?: string;
}
