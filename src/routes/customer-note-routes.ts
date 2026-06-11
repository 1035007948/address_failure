import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppServices } from '../services';

export function registerCustomerNoteRoutes(fastify: FastifyInstance, services: AppServices) {
  fastify.get('/api/customer-notes/history/:customerId', async (request: FastifyRequest, reply: FastifyReply) => {
    const { customerId } = request.params as { customerId: string };
    const { page, limit } = request.query as Record<string, string>;
    const result = await services.customerNoteService.getHistory(
      customerId,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 50
    );
    return reply.send(result);
  });

  fastify.get('/api/customer-notes/task/:taskId', async (request: FastifyRequest, reply: FastifyReply) => {
    const { taskId } = request.params as { taskId: string };
    const notes = await services.customerNoteService.getByTaskId(taskId);
    return reply.send(notes);
  });

  fastify.post('/api/customer-notes', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as Record<string, string>;
    const note = await services.customerNoteService.create({
      customer_id: body.customer_id,
      customer_name: body.customer_name,
      task_id: body.task_id,
      note_content: body.note_content,
      note_type: body.note_type,
      created_by: body.created_by,
    });
    return reply.code(201).send(note);
  });

  fastify.post('/api/customer-notes/:id/archive', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const note = await services.customerNoteService.archive(id);
    if (!note) return reply.code(404).send({ error: '客户备注不存在' });
    return reply.send(note);
  });
}
