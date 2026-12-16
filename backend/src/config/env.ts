import dotenv from 'dotenv';
import path from 'path';
import type { SignOptions } from 'jsonwebtoken';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const MIN_PRODUCTION_JWT_SECRET_LENGTH = 32;
const DEV_FALLBACK_JWT_SECRET = 'dev_only_regexriddle_jwt_secret_change_me_in_env';
const TEST_FALLBACK_JWT_SECRET = 'test_only_regexriddle_jwt_secret_key_32chars';

export function resolveJwtSecret(sourceEnv: NodeJS.ProcessEnv = process.env): string {
  const nodeEnv = sourceEnv.NODE_ENV || 'development';
  const configuredSecret = sourceEnv.JWT_SECRET?.trim();

  if (nodeEnv === 'production') {
    if (!configuredSecret || configuredSecret.length < MIN_PRODUCTION_JWT_SECRET_LENGTH) {
      throw new Error(
        `Configurazione non valida: in produzione JWT_SECRET deve essere definita via .env ed essere lunga almeno ${MIN_PRODUCTION_JWT_SECRET_LENGTH} caratteri.`
      );
    }
    return configuredSecret;
  }

  if (configuredSecret) {
    return configuredSecret;
  }

  if (nodeEnv === 'test') {
    return TEST_FALLBACK_JWT_SECRET;
  }

  console.warn(
    '⚠️  JWT_SECRET non configurata in .env: in uso una chiave temporanea di sviluppo. Copia backend/.env.example in backend/.env per impostarne una dedicata.'
  );
  return DEV_FALLBACK_JWT_SECRET;
}

export function parseCorsOrigins(rawOrigin?: string): string[] | '*' {
  const trimmed = rawOrigin?.trim();
  if (!trimmed) {
    return ['http://localhost:5173', 'http://127.0.0.1:5173'];
  }
  if (trimmed === '*') {
    return '*';
  }
  return trimmed
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);
}

function parsePositiveInt(rawValue: string | undefined, fallback: number): number {
  const parsed = Number(rawValue);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

const nodeEnv = process.env.NODE_ENV || 'development';

export const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isTest: nodeEnv === 'test',
  port: parsePositiveInt(process.env.PORT, 5000),
  jwtSecret: resolveJwtSecret(process.env),
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN?.trim() || '7d') as SignOptions['expiresIn'],
  dbPath:
    process.env.DB_PATH?.trim() ||
    (nodeEnv === 'test' ? ':memory:' : path.join(__dirname, '../../data/regexriddle.db')),
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
  rateLimitAuthWindowMs: parsePositiveInt(process.env.RATE_LIMIT_AUTH_WINDOW_MS, 15 * 60 * 1000),
  rateLimitAuthMax: parsePositiveInt(process.env.RATE_LIMIT_AUTH_MAX, 20),
  rateLimitAttemptWindowMs: parsePositiveInt(process.env.RATE_LIMIT_ATTEMPT_WINDOW_MS, 60 * 1000),
  rateLimitAttemptMax: parsePositiveInt(process.env.RATE_LIMIT_ATTEMPT_MAX, 30)
};

export default env;
