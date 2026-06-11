import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppServices } from '../services';

export function registerExportRoutes(fastify: FastifyInstance, services: AppServices) {
  fastify.get('/api/export/tasks', async (request: FastifyRequest, reply: FastifyReply) => {
    const { status } = request.query as Record<string, string>;
    const csv = await services.exportService.exportTasksToCSV(status);
    reply.header('Content-Type', 'text/csv');
    reply.header('Content-Disposition', 'attachment; filename="delivery_tasks.csv"');
    return reply.send(csv);
  });

  fastify.get('/api/export/failure-reasons', async (request: FastifyRequest, reply: FastifyReply) => {
    const { category, status } = request.query as Record<string, string>;
    const csv = await services.exportService.exportReasonsToCSV(category, status);
    reply.header('Content-Type', 'text/csv');
    reply.header('Content-Disposition', 'attachment; filename="failure_reasons.csv"');
    return reply.send(csv);
  });

  fastify.get('/api/export/reschedule-windows', async (request: FastifyRequest, reply: FastifyReply) => {
    const { status } = request.query as Record<string, string>;
    const csv = await services.exportService.exportWindowsToCSV(status);
    reply.header('Content-Type', 'text/csv');
    reply.header('Content-Disposition', 'attachment; filename="reschedule_windows.csv"');
    return reply.send(csv);
  });

  fastify.get('/api/export/driver-shifts', async (request: FastifyRequest, reply: FastifyReply) => {
    const { status } = request.query as Record<string, string>;
    const csv = await services.exportService.exportShiftsToCSV(status);
    reply.header('Content-Type', 'text/csv');
    reply.header('Content-Disposition', 'attachment; filename="driver_shifts.csv"');
    return reply.send(csv);
  });
}
