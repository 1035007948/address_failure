import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppServices } from '../services';
import { RescheduleWindowStatus } from '../models/reschedule-window';

export function registerRescheduleWindowRoutes(fastify: FastifyInstance, services: AppServices) {
  fastify.get('/api/reschedule-windows', async (request: FastifyRequest, reply: FastifyReply) => {
    const { status, owner_id, page, limit } = request.query as Record<string, string>;
    const result = await services.rescheduleWindowService.list(
      status as RescheduleWindowStatus | undefined,
      owner_id,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20
    );
    return reply.send(result);
  });

  fastify.get('/api/reschedule-windows/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const window = await services.rescheduleWindowService.getById(id);
    if (!window) return reply.code(404).send({ error: '改约窗口不存在' });
    return reply.send(window);
  });

  fastify.post('/api/reschedule-windows', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as Record<string, string | number | string[]>;
    const window = await services.rescheduleWindowService.create({
      owner_id: body.owner_id as string,
      owner_name: body.owner_name as string,
      window_name: body.window_name as string,
      start_time: body.start_time as string,
      end_time: body.end_time as string,
      max_capacity: body.max_capacity as number,
      matched_shift_ids: body.matched_shift_ids as string[],
    });
    return reply.code(201).send(window);
  });

  fastify.put('/api/reschedule-windows/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const body = request.body as Record<string, string | number | string[]>;
    const window = await services.rescheduleWindowService.update(id, {
      status: body.status as RescheduleWindowStatus,
      max_capacity: body.max_capacity as number,
      matched_shift_ids: body.matched_shift_ids as string[],
    });
    if (!window) return reply.code(404).send({ error: '改约窗口不存在' });
    return reply.send(window);
  });

  fastify.get('/api/reschedule-windows/available', async (request: FastifyRequest, reply: FastifyReply) => {
    const { start_time, end_time } = request.query as Record<string, string>;
    const windows = await services.rescheduleWindowService.findAvailable(
      new Date(start_time),
      new Date(end_time)
    );
    return reply.send(windows);
  });
}
