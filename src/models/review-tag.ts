export enum ReviewTagStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ARCHIVED = 'archived',
}

export interface ReviewTag {
  id: string;
  tag_name: string;
  tag_category: string;
  related_batch_id: string | null;
  description: string;
  hit_count: number;
  status: ReviewTagStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CreateReviewTagInput {
  tag_name: string;
  tag_category: string;
  related_batch_id?: string;
  description: string;
}

export interface UpdateReviewTagInput {
  status?: ReviewTagStatus;
  description?: string;
}
