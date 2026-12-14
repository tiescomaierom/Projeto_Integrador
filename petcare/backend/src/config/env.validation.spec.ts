import { validateEnv } from './env.validation';

// Valores fictícios, usados só no teste
const validEnv = {
  DB_HOST: 'db.example.test',
  DB_PORT: '3306',
  DB_NAME: 'petcare_test',
  DB_USER: 'test_user',
  DB_PASSWORD: 'test-password-value',
  JWT_SECRET: 'test-jwt-secret-with-at-least-32-characters',
};

const getErrorMessage = (config: Record<string, unknown>): string => {
  try {
    validateEnv(config);
  } catch (error) {
    return (error as Error).message;
  }
  throw new Error('Expected validateEnv to fail');
};

describe('validateEnv', () => {
  it('accepts a complete environment and converts DB_PORT to a number', () => {
    expect(validateEnv(validEnv).DB_PORT).toBe(3306);
  });

  it.each(Object.keys(validEnv))('fails and names %s when it is missing', (name) => {
    const message = getErrorMessage({ ...validEnv, [name]: undefined });

    expect(message).toContain(name);
  });

  it.each(Object.keys(validEnv))('fails and names %s when it is empty', (name) => {
    const message = getErrorMessage({ ...validEnv, [name]: '' });

    expect(message).toContain(name);
  });

  it.each(['abc', '0', '70000', '33.5'])('rejects DB_PORT "%s"', (port) => {
    expect(getErrorMessage({ ...validEnv, DB_PORT: port })).toContain('DB_PORT');
  });

  it('lists every invalid variable at once', () => {
    const message = getErrorMessage({});

    Object.keys(validEnv).forEach((name) => expect(message).toContain(name));
  });

  it('never shows values in the error message', () => {
    const message = getErrorMessage({ ...validEnv, DB_HOST: undefined, DB_PORT: 'abc' });

    expect(message).not.toContain(validEnv.DB_PASSWORD);
    expect(message).not.toContain(validEnv.DB_USER);
    expect(message).not.toContain('abc');
  });
});

describe('validateEnv JWT settings', () => {
  it('defaults JWT_EXPIRES_IN to 1h', () => {
    expect(validateEnv(validEnv).JWT_EXPIRES_IN).toBe('1h');
  });

  it('rejects a short JWT_SECRET', () => {
    expect(getErrorMessage({ ...validEnv, JWT_SECRET: 'short' })).toContain('JWT_SECRET');
  });

  it('rejects an invalid JWT_EXPIRES_IN', () => {
    expect(getErrorMessage({ ...validEnv, JWT_EXPIRES_IN: 'one hour' })).toContain(
      'JWT_EXPIRES_IN',
    );
  });
});
