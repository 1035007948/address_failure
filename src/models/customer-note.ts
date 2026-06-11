export enum CustomerNoteStatus {
  ACTIVE = 'active',
  ARCHIVED = 'archived',
  DELETED = 'deleted',
}

export interface CustomerNote {
  id: string;
  customer_id: string;
  customer_name: string;
  task_id: string;
  note_content: string;
  note_type: string;
  status: CustomerNoteStatus;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateCustomerNoteInput {
  customer_id: string;
  customer_name: string;
  task_id: string;
  note_content: string;
  note_type: string;
  created_by: string;
}
