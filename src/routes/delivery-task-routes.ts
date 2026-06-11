import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppServices } from '../services';
import { DeliveryTaskStatus } from '../models/delivery-task';

export function registerDeliveryTaskRoutes(fastify: FastifyInstance, services: AppServices) {
  fastify.get('/api/delivery-tasks', async (request: FastifyRequest, reply: FastifyReply) => {
    const { status, page, limit } = request.query as Record<string, string>;
    const result = await services.deliveryTaskService.list(
      status as DeliveryTaskStatus | undefined,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20
    );
    return reply.send(result);
  });

  fastify.get('/api/delivery-tasks/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const task = await services.deliveryTaskService.getById(id);
    if (!task) return reply.code(404).send({ error: '配送任务不存在' });
    return reply.send(task);
  });

  fastify.post('/api/delivery-tasks', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as Record<string, string>;
    const task = await services.deliveryTaskService.create({
      task_no: body.task_no,
      task_name: body.task_name,
      customer_id: body.customer_id,
      customer_name: body.customer_name,
      address: body.address,
      driver_id: body.driver_id,
      driver_name: body.driver_name,
      shift_id: body.shift_id,
      scheduled_date: body.scheduled_date,
    });
    return reply.code(201).send(task);
  });

  fastify.put('/api/delivery-tasks/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const body = request.body as Record<string, string>;
    const task = await services.deliveryTaskService.update(id, {
      status: body.status as DeliveryTaskStatus,
      reschedule_window_id: body.reschedule_window_id,
      failure_reason_id: body.failure_reason_id,
    });
    if (!task) return reply.code(404).send({ error: '配送任务不存在' });
    return reply.send(task);
  });

  fastify.post('/api/delivery-tasks/:id/transition', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const body = request.body as Record<string, string>;
    try {
      const task = await services.deliveryTaskService.transitionStatus(
        id,
        body.from_status as DeliveryTaskStatus,
        body.to_status as DeliveryTaskStatus
      );
      if (!task) return reply.code(404).send({ error: '配送任务不存在或状态不匹配' });
      return reply.send(task);
    } catch (error: unknown) {
      return reply.code(400).send({ error: (error as Error).message });
    }
  });
}
