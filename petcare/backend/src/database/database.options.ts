import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { DataSourceOptions } from 'typeorm';

const projectEnvPath = resolve(__dirname, '../../../.env');

if (existsSync(projectEnvPath)) {
  process.loadEnvFile(projectEnvPath);
}

const requireEnvironmentVariable = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const databasePort = Number(process.env.DB_PORT ?? 3306);
if (!Number.isInteger(databasePort) || databasePort < 1 || databasePort > 65535) {
  throw new Error('DB_PORT must be an integer between 1 and 65535');
}

export const databaseOptions: DataSourceOptions = {
  type: 'mysql',
  host: requireEnvironmentVariable('DB_HOST'),
  port: databasePort,
  username: requireEnvironmentVariable('DB_USER'),
  password: requireEnvironmentVariable('DB_PASSWORD'),
  database: requireEnvironmentVariable('DB_NAME'),
  entities: [resolve(__dirname, 'entities/*.entity{.ts,.js}')],
  migrations: [resolve(__dirname, 'migrations/*{.ts,.js}')],
  migrationsTableName: 'typeorm_migrations',
  migrationsRun: false,
  synchronize: false,
};
