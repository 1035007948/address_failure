import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppServices } from '../services';

export function registerStatisticsRoutes(fastify: FastifyInstance, services: AppServices) {
  fastify.get('/api/statistics/summary', async (_request: FastifyRequest, reply: FastifyReply) => {
    const summary = await services.statisticsService.getSummary();
    return reply.send(summary);
  });
}
