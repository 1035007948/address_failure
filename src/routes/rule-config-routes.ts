import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppServices } from '../services';

export function registerRuleConfigRoutes(fastify: FastifyInstance, services: AppServices) {
  fastify.get('/api/rules', async (_request: FastifyRequest, reply: FastifyReply) => {
    const rules = await services.ruleConfigService.list();
    return reply.send(rules);
  });

  fastify.get('/api/rules/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const rule = await services.ruleConfigService.getById(id);
    if (!rule) return reply.code(404).send({ error: '规则配置不存在' });
    return reply.send(rule);
  });

  fastify.put('/api/rules/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const body = request.body as { is_enabled?: boolean; config_json?: Record<string, unknown> };
    const rule = await services.ruleConfigService.update(id, body);
    if (!rule) return reply.code(404).send({ error: '规则配置不存在' });
    return reply.send(rule);
  });

  fastify.post('/api/rules/:id/toggle', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const rule = await services.ruleConfigService.toggle(id);
    if (!rule) return reply.code(404).send({ error: '规则配置不存在' });
    return reply.send(rule);
  });
}
