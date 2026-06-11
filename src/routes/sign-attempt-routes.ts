import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppServices } from '../services';
import { RiskLevel, SignAttemptStatus } from '../models/sign-attempt';

export function registerSignAttemptRoutes(fastify: FastifyInstance, services: AppServices) {
  fastify.get('/api/sign-attempts', async (request: FastifyRequest, reply: FastifyReply) => {
    const { risk_level, status, page, limit } = request.query as Record<string, string>;
    const result = await services.signAttemptService.list(
      risk_level as RiskLevel | undefined,
      status as SignAttemptStatus | undefined,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20
    );
    return reply.send(result);
  });

  fastify.get('/api/sign-attempts/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const attempt = await services.signAttemptService.getById(id);
    if (!attempt) return reply.code(404).send({ error: '签收尝试记录不存在' });
    return reply.send(attempt);
  });

  fastify.post('/api/sign-attempts', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as Record<string, string | number>;
    const attempt = await services.signAttemptService.create({
      task_id: body.task_id as string,
      task_no: body.task_no as string,
      customer_id: body.customer_id as string,
      address: body.address as string,
      risk_level: body.risk_level as RiskLevel,
      attempt_count: body.attempt_count as number,
    });
    return reply.code(201).send(attempt);
  });

  fastify.post('/api/sign-attempts/:id/conclusion', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const body = request.body as Record<string, string>;
    const attempt = await services.signAttemptService.processConclusion(id, {
      status: body.status as SignAttemptStatus,
      conclusion: body.conclusion,
      handler_id: body.handler_id,
    });
    if (!attempt) return reply.code(404).send({ error: '签收尝试记录不存在' });
    return reply.send(attempt);
  });
}
