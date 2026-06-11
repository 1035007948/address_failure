export enum RescheduleWindowStatus {
  AVAILABLE = 'available',
  BOOKED = 'booked',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
}

export interface RescheduleWindow {
  id: string;
  owner_id: string;
  owner_name: string;
  window_name: string;
  start_time: Date;
  end_time: Date;
  max_capacity: number;
  current_bookings: number;
  status: RescheduleWindowStatus;
  matched_shift_ids: string[];
  created_at: Date;
  updated_at: Date;
}

export interface CreateRescheduleWindowInput {
  owner_id: string;
  owner_name: string;
  window_name: string;
  start_time: string;
  end_time: string;
  max_capacity: number;
  matched_shift_ids?: string[];
}

export interface UpdateRescheduleWindowInput {
  status?: RescheduleWindowStatus;
  max_capacity?: number;
  matched_shift_ids?: string[];
}
