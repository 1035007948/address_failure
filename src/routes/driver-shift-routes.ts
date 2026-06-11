import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppServices } from '../services';
import { DriverShiftStatus } from '../models/driver-shift';

export function registerDriverShiftRoutes(fastify: FastifyInstance, services: AppServices) {
  fastify.get('/api/driver-shifts', async (request: FastifyRequest, reply: FastifyReply) => {
    const { status, station_id, page, limit } = request.query as Record<string, string>;
    const result = await services.driverShiftService.list(
      status as DriverShiftStatus | undefined,
      station_id,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20
    );
    return reply.send(result);
  });

  fastify.get('/api/driver-shifts/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const shift = await services.driverShiftService.getById(id);
    if (!shift) return reply.code(404).send({ error: '司机班次不存在' });
    return reply.send(shift);
  });

  fastify.get('/api/driver-shifts/driver/:driverId', async (request: FastifyRequest, reply: FastifyReply) => {
    const { driverId } = request.params as { driverId: string };
    const shifts = await services.driverShiftService.getByDriverId(driverId);
    return reply.send(shifts);
  });

  fastify.post('/api/driver-shifts', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = request.body as Record<string, string>;
    const shift = await services.driverShiftService.create({
      shift_no: body.shift_no,
      driver_id: body.driver_id,
      driver_name: body.driver_name,
      time_window_start: body.time_window_start,
      time_window_end: body.time_window_end,
      station_id: body.station_id,
      station_name: body.station_name,
    });
    return reply.code(201).send(shift);
  });

  fastify.put('/api/driver-shifts/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const body = request.body as Record<string, string | number>;
    const shift = await services.driverShiftService.update(id, {
      status: body.status as DriverShiftStatus,
      assigned_task_count: body.assigned_task_count as number,
      completed_task_count: body.completed_task_count as number,
      failed_task_count: body.failed_task_count as number,
    });
    if (!shift) return reply.code(404).send({ error: '司机班次不存在' });
    return reply.send(shift);
  });

  fastify.get('/api/driver-shifts/abnormal-aggregates', async (_request: FastifyRequest, reply: FastifyReply) => {
    const aggregates = await services.driverShiftService.getAbnormalAggregates();
    return reply.send(aggregates);
  });
}
