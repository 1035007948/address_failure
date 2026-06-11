import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppServices } from '../services';
import { ReviewTagStatus } from '../models/review-tag';

export function registerReviewTagRoutes(fastify: FastifyInstance, services: AppServices) {
  fastify.get('/api/review-tags', async (request: FastifyRequest, reply: FastifyReply) => {
    const { status, category, page, limit } = request.query as Record<string, string>;
    const result = await services.reviewTagService.list(
      status as ReviewTagStatus | undefined,
      category,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20
    );
    return reply.send(result);
  });

  fastify.get('/api/review-tags/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const tag = await services.reviewTagService.getById(id);
    if (!tag) return reply.code(404).send({ error: '复盘标签不存在' });
    return reply.send(tag);
  });

  fastify.post('/api/review-tags', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as Record<string, string>;
    const tag = await services.reviewTagService.create({
      tag_name: body.tag_name,
      tag_category: body.tag_category,
      related_batch_id: body.related_batch_id,
      description: body.description,
    });
    return reply.code(201).send(tag);
  });

  fastify.put('/api/review-tags/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const body = request.body as Record<string, string>;
    const tag = await services.reviewTagService.update(id, {
      status: body.status as ReviewTagStatus,
      description: body.description,
    });
    if (!tag) return reply.code(404).send({ error: '复盘标签不存在' });
    return reply.send(tag);
  });

  fastify.post('/api/review-tags/:id/archive', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const tag = await services.reviewTagService.archiveToException(id);
    if (!tag) return reply.code(404).send({ error: '复盘标签不存在' });
    return reply.send(tag);
  });
}
