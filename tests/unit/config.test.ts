describe('Configuration', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should use default values when env vars are not set', () => {
    delete process.env.PORT;
    delete process.env.DB_HOST;
    delete process.env.DB_NAME;

    jest.resetModules();
    const { config } = require('../src/config');

    expect(config.port).toBe(3000);
    expect(config.database.host).toBe('localhost');
    expect(config.database.database).toBe('address_failure_db');
  });

  it('should use env vars when set', () => {
    process.env.PORT = '8080';
    process.env.DB_HOST = 'remote-host';
    process.env.DB_NAME = 'custom_db';

    jest.resetModules();
    const { config } = require('../src/config');

    expect(config.port).toBe(8080);
    expect(config.database.host).toBe('remote-host');
    expect(config.database.database).toBe('custom_db');
  });
});
