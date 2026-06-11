import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppServices } from '../services';

export function registerAuditLogRoutes(fastify: FastifyInstance, services: AppServices) {
  fastify.get('/api/audit', async (request: FastifyRequest, reply: FastifyReply) => {
    const { entity_type, entity_id, page, limit } = request.query as Record<string, string>;
    const result = await services.auditLogService.list(
      entity_type,
      entity_id,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 50
    );
    return reply.send(result);
  });
}
