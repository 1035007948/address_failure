export enum DriverShiftStatus {
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  ABNORMAL = 'abnormal',
  CANCELLED = 'cancelled',
}

export interface DriverShift {
  id: string;
  shift_no: string;
  driver_id: string;
  driver_name: string;
  time_window_start: Date;
  time_window_end: Date;
  station_id: string;
  station_name: string;
  assigned_task_count: number;
  completed_task_count: number;
  failed_task_count: number;
  status: DriverShiftStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CreateDriverShiftInput {
  shift_no: string;
  driver_id: string;
  driver_name: string;
  time_window_start: string;
  time_window_end: string;
  station_id: string;
  station_name: string;
}

export interface UpdateDriverShiftInput {
  status?: DriverShiftStatus;
  assigned_task_count?: number;
  completed_task_count?: number;
  failed_task_count?: number;
}
