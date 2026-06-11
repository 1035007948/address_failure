import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from './config';
import { createServices } from './services';
import { registerDeliveryTaskRoutes } from './routes/delivery-task-routes';
import { registerFailureReasonRoutes } from './routes/failure-reason-routes';
import { registerRescheduleWindowRoutes } from './routes/reschedule-window-routes';
import { registerDriverShiftRoutes } from './routes/driver-shift-routes';
import { registerCustomerNoteRoutes } from './routes/customer-note-routes';
import { registerSignAttemptRoutes } from './routes/sign-attempt-routes';
import { registerReviewTagRoutes } from './routes/review-tag-routes';
import { registerAuditLogRoutes } from './routes/audit-log-routes';
import { registerRuleConfigRoutes } from './routes/rule-config-routes';
import { registerCalculationRoutes } from './routes/calculation-routes';
import { registerStatisticsRoutes } from './routes/statistics-routes';
import { registerExportRoutes } from './routes/export-routes';

async function start() {
  const fastify = Fastify({
    logger: true,
  });

  await fastify.register(cors, {
    origin: true,
  });

  fastify.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  const services = createServices();

  registerDeliveryTaskRoutes(fastify, services);
  registerFailureReasonRoutes(fastify, services);
  registerRescheduleWindowRoutes(fastify, services);
  registerDriverShiftRoutes(fastify, services);
  registerCustomerNoteRoutes(fastify, services);
  registerSignAttemptRoutes(fastify, services);
  registerReviewTagRoutes(fastify, services);
  registerAuditLogRoutes(fastify, services);
  registerRuleConfigRoutes(fastify, services);
  registerCalculationRoutes(fastify, services);
  registerStatisticsRoutes(fastify, services);
  registerExportRoutes(fastify, services);

  try {
    await fastify.listen({ port: config.port, host: config.host });
    console.log(`地址失败复发分析服务已启动: http://${config.host}:${config.port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();
