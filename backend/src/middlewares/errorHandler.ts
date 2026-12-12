import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import env from '../config/env';

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction): void {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json({ error: 'Il file caricato supera il limite massimo consentito di 2 MB.' });
      return;
    }
    res.status(400).json({ error: 'Errore durante il caricamento del file.' });
    return;
  }

  if (err?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Payload della richiesta troppo grande.' });
    return;
  }

  if (err instanceof SyntaxError && (err as any).status === 400 && 'body' in err) {
    res.status(400).json({ error: 'Payload JSON non valido.' });
    return;
  }

  const status = err?.status || err?.statusCode || 500;

  if (status >= 500 || !env.isTest) {
    console.error('❌ Errore Backend:', err);
  }

  const message =
    status >= 500 && env.isProduction
      ? 'Errore interno del server.'
      : err?.message || 'Errore interno del server.';

  res.status(status).json({ error: message });
}

export default errorHandler;
