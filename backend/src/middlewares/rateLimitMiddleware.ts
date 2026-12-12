import { rateLimit } from 'express-rate-limit';
import env from '../config/env';

export interface RateLimiterConfig {
  windowMs: number;
  limit: number;
  message: string;
  skipInTest?: boolean;
}

export function createRateLimiter({
  windowMs,
  limit,
  message,
  skipInTest = true
}: RateLimiterConfig) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: message },
    skip: () => skipInTest && env.isTest && process.env.ENABLE_RATE_LIMIT_IN_TEST !== 'true'
  });
}

export const authLimiter = createRateLimiter({
  windowMs: env.rateLimitAuthWindowMs,
  limit: env.rateLimitAuthMax,
  message: 'Troppi tentativi di autenticazione. Riprova tra qualche minuto.'
});

export const attemptLimiter = createRateLimiter({
  windowMs: env.rateLimitAttemptWindowMs,
  limit: env.rateLimitAttemptMax,
  message: 'Troppi tentativi di risoluzione in poco tempo. Attendi un minuto prima di riprovare.'
});
