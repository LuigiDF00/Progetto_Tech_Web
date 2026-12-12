import env from './config/env';

import express, { Request, Response } from 'express';
import cors, { CorsOptions } from 'cors';
import helmet from 'helmet';
import path from 'path';

import authRoutes from './routes/authRoutes';
import riddleRoutes from './routes/riddleRoutes';
import userRoutes from './routes/userRoutes';
import leaderboardRoutes from './routes/leaderboardRoutes';
import errorHandler from './middlewares/errorHandler';

const app = express();

// Header HTTP di sicurezza compatibili con caricamento cross-origin degli avatar (/uploads/avatars)
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Consenti richieste prive di header Origin (proxy Vite, curl, Supertest, chiamate server-side)
    if (!origin || env.corsOrigins === '*' || env.corsOrigins.includes(origin)) {
      return callback(null, true);
    }
    const corsError = new Error('Origine non consentita dalla policy CORS.') as Error & { status?: number };
    corsError.status = 403;
    return callback(corsError);
  },
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads'), {
  dotfiles: 'ignore',
  index: false
}));

app.use('/api/auth', authRoutes);
app.use('/api/riddles', riddleRoutes);
app.use('/api/users', userRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

export default app;
