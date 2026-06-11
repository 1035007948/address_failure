import http from 'http';

const BASE_URL = 'http://localhost:3000';

function makeRequest(method: string, path: string, body?: Record<string, unknown>): Promise<{ statusCode: number; data: string }> {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        resolve({ statusCode: res.statusCode || 0, data });
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

describe('API Integration Tests', () => {
  it('health check should return ok', async () => {
    const { statusCode, data } = await makeRequest('GET', '/health');
    expect(statusCode).toBe(200);
    const parsed = JSON.parse(data);
    expect(parsed.status).toBe('ok');
  });

  it('should list delivery tasks', async () => {
    const { statusCode, data } = await makeRequest('GET', '/api/delivery-tasks');
    expect(statusCode).toBe(200);
    const parsed = JSON.parse(data);
    expect(parsed).toHaveProperty('tasks');
    expect(parsed).toHaveProperty('total');
  });

  it('should list failure reasons', async () => {
    const { statusCode, data } = await makeRequest('GET', '/api/failure-reasons');
    expect(statusCode).toBe(200);
    const parsed = JSON.parse(data);
    expect(parsed).toHaveProperty('reasons');
    expect(parsed).toHaveProperty('total');
  });

  it('should list reschedule windows', async () => {
    const { statusCode, data } = await makeRequest('GET', '/api/reschedule-windows');
    expect(statusCode).toBe(200);
    const parsed = JSON.parse(data);
    expect(parsed).toHaveProperty('windows');
    expect(parsed).toHaveProperty('total');
  });

  it('should list driver shifts', async () => {
    const { statusCode, data } = await makeRequest('GET', '/api/driver-shifts');
    expect(statusCode).toBe(200);
    const parsed = JSON.parse(data);
    expect(parsed).toHaveProperty('shifts');
    expect(parsed).toHaveProperty('total');
  });

  it('should get statistics summary', async () => {
    const { statusCode, data } = await makeRequest('GET', '/api/statistics/summary');
    expect(statusCode).toBe(200);
    const parsed = JSON.parse(data);
    expect(parsed).toHaveProperty('delivery_tasks');
    expect(parsed).toHaveProperty('failure_reasons');
    expect(parsed).toHaveProperty('reschedule_windows');
    expect(parsed).toHaveProperty('driver_shifts');
    expect(parsed).toHaveProperty('sign_attempts');
  });

  it('should get rule configs', async () => {
    const { statusCode, data } = await makeRequest('GET', '/api/rules');
    expect(statusCode).toBe(200);
    const parsed = JSON.parse(data);
    expect(Array.isArray(parsed)).toBe(true);
  });

  it('should get audit logs', async () => {
    const { statusCode, data } = await makeRequest('GET', '/api/audit');
    expect(statusCode).toBe(200);
    const parsed = JSON.parse(data);
    expect(parsed).toHaveProperty('logs');
    expect(parsed).toHaveProperty('total');
  });

  it('should create a delivery task', async () => {
    const { statusCode, data } = await makeRequest('POST', '/api/delivery-tasks', {
      task_no: 'DT-TEST-001',
      task_name: '测试配送任务',
      customer_id: 'CUST-TEST',
      customer_name: '测试客户',
      address: '测试地址',
      driver_id: 'DRV-TEST',
      driver_name: '测试司机',
      shift_id: 'SHIFT-TEST',
      scheduled_date: '2024-02-01 09:00:00',
    });
    expect(statusCode).toBe(201);
    const parsed = JSON.parse(data);
    expect(parsed.task_no).toBe('DT-TEST-001');
  });

  it('should export tasks as CSV', async () => {
    const { statusCode, data } = await makeRequest('GET', '/api/export/tasks');
    expect(statusCode).toBe(200);
    expect(data).toContain('id,task_no,task_name');
  });
});
