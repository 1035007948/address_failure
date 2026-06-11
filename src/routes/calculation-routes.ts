import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppServices } from '../services';

export function registerCalculationRoutes(fastify: FastifyInstance, services: AppServices) {
  fastify.get('/api/calculate/failure-recurrence', async (request: FastifyRequest, reply: FastifyReply) => {
    const { days } = request.query as Record<string, string>;
    const result = await services.calculationService.calculateFailureRecurrenceRate(
      days ? parseInt(days, 10) : 30
    );
    return reply.send({ data: result, explanation: '失败复发率根据近 30 天相同客户、地址和司机组合统计，同一地址连续失败时自动生成地址修正建议' });
  });

  fastify.get('/api/calculate/first-delivery-score/:taskId', async (request: FastifyRequest, reply: FastifyReply) => {
    const { taskId } = request.params as { taskId: string };
    const result = await services.calculationService.calculateFirstDeliveryScore(taskId);
    if (!result) return reply.code(404).send({ error: '配送任务不存在' });
    return reply.send(result);
  });
}
