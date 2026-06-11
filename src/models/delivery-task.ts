export enum DeliveryTaskStatus {
  PENDING = 'pending',
  IN_TRANSIT = 'in_transit',
  DELIVERED = 'delivered',
  FAILED = 'failed',
  RESCHEDULED = 'rescheduled',
  RETURNED = 'returned',
  CLOSED = 'closed',
}

export interface DeliveryTask {
  id: string;
  task_no: string;
  task_name: string;
  status: DeliveryTaskStatus;
  customer_id: string;
  customer_name: string;
  address: string;
  driver_id: string;
  driver_name: string;
  shift_id: string;
  scheduled_date: Date;
  reschedule_window_id: string | null;
  failure_reason_id: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface CreateDeliveryTaskInput {
  task_no: string;
  task_name: string;
  customer_id: string;
  customer_name: string;
  address: string;
  driver_id: string;
  driver_name: string;
  shift_id: string;
  scheduled_date: string;
}

export interface UpdateDeliveryTaskInput {
  status?: DeliveryTaskStatus;
  reschedule_window_id?: string | null;
  failure_reason_id?: string | null;
}
