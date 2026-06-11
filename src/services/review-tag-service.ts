import { ReviewTagRepository } from '../repositories/review-tag-repository';
import { AuditLogRepository } from '../repositories/audit-log-repository';
import { ReviewTag, ReviewTagStatus, CreateReviewTagInput, UpdateReviewTagInput } from '../models/review-tag';

export class ReviewTagService {
  constructor(
    private repo: ReviewTagRepository,
    private auditRepo: AuditLogRepository
  ) {}

  async list(status?: ReviewTagStatus, category?: string, page = 1, limit = 20): Promise<{ tags: ReviewTag[]; total: number }> {
    return this.repo.findAll(status, category, page, limit);
  }

  async getById(id: string): Promise<ReviewTag | null> {
    return this.repo.findById(id);
  }

  async create(input: CreateReviewTagInput, operatorId = 'system', operatorName = '系统'): Promise<ReviewTag> {
    const tag = await this.repo.create(input);
    await this.auditRepo.create('create', 'review_tag', tag.id, operatorId, operatorName, `创建复盘标签 ${tag.tag_name}`);
    return tag;
  }

  async update(id: string, input: UpdateReviewTagInput, operatorId = 'system', operatorName = '系统'): Promise<ReviewTag | null> {
    const tag = await this.repo.update(id, input);
    if (tag) {
      await this.auditRepo.create('update', 'review_tag', tag.id, operatorId, operatorName, `更新复盘标签 ${tag.tag_name}`);
    }
    return tag;
  }

  async archiveToException(tagId: string, operatorId = 'system', operatorName = '系统'): Promise<ReviewTag | null> {
    return this.update(tagId, { status: ReviewTagStatus.ARCHIVED }, operatorId, operatorName);
  }
}
