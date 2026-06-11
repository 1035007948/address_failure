import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppServices } from '../services';
import { FailureReasonCategory, FailureReasonStatus } from '../models/failure-reason';

export function registerFailureReasonRoutes(fastify: FastifyInstance, services: AppServices) {
  fastify.get('/api/failure-reasons', async (request: FastifyRequest, reply: FastifyReply) => {
    const { category, status, page, limit } = request.query as Record<string, string>;
    const result = await services.failureReasonService.list(
      category as FailureReasonCategory | undefined,
      status as FailureReasonStatus | undefined,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20
    );
    return reply.send(result);
  });

  fastify.get('/api/failure-reasons/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const reason = await services.failureReasonService.getById(id);
    if (!reason) return reply.code(404).send({ error: '失败原因不存在' });
    return reply.send(reason);
  });

  fastify.post('/api/failure-reasons', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as Record<string, string>;
    const reason = await services.failureReasonService.create({
      category: body.category as FailureReasonCategory,
      reason_code: body.reason_code,
      reason_desc: body.reason_desc,
      target_type: body.target_type,
      target_id: body.target_id,
      suggested_reschedule_strategy: body.suggested_reschedule_strategy,
    });
    return reply.code(201).send(reason);
  });

  fastify.post('/api/failure-reasons/batch-import', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as { reasons: Array<Record<string, string>> };
    const reasons = await services.failureReasonService.batchImport({
      reasons: body.reasons.map(r => ({
        category: r.category as FailureReasonCategory,
        reason_code: r.reason_code,
        reason_desc: r.reason_desc,
        target_type: r.target_type,
        target_id: r.target_id,
        suggested_reschedule_strategy: r.suggested_reschedule_strategy,
      })),
    });
    return reply.code(201).send({ count: reasons.length, reasons });
  });

  fastify.post('/api/failure-reasons/:id/review', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const body = request.body as { status: string };
    try {
      const reason = await services.failureReasonService.review(id, body.status as FailureReasonStatus);
      if (!reason) return reply.code(404).send({ error: '失败原因不存在' });
      return reply.send(reason);
    } catch (error: unknown) {
      return reply.code(400).send({ error: (error as Error).message });
    }
  });
}
