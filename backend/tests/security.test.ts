import express from 'express';
import request from 'supertest';
import app from '../src/app';
import { sequelize } from '../src/models';
import { resolveJwtSecret } from '../src/config/env';
import { createRateLimiter } from '../src/middlewares/rateLimitMiddleware';

describe('Express Security Hardening Tests', () => {
  let userToken: string;
  let userId: number;

  beforeAll(async () => {
    await sequelize.sync({ force: true });

    const regRes = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'sec_tester',
        email: 'sec.tester@test.it',
        password: 'password123'
      });

    expect(regRes.statusCode).toEqual(201);
    userToken = regRes.body.token;
    userId = regRes.body.user.id;
  });

  test('1. Helmet imposta gli header di sicurezza e CORP cross-origin per gli avatar', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toEqual(200);
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toEqual('nosniff');
    expect(res.headers['x-frame-options']).toEqual('SAMEORIGIN');
    expect(res.headers['cross-origin-resource-policy']).toEqual('cross-origin');
  });

  test('2. CORS consente origini autorizzate e blocca origini non autorizzate (403)', async () => {
    const allowedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');
    expect(allowedRes.statusCode).toEqual(200);
    expect(allowedRes.headers['access-control-allow-origin']).toEqual('http://localhost:5173');

    const blockedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil-origin.example');
    expect(blockedRes.statusCode).toEqual(403);
    expect(blockedRes.body.error).toMatch(/CORS/i);
  });

  test('3. resolveJwtSecret fallisce in produzione se JWT_SECRET manca o è troppo corta', () => {
    expect(() => resolveJwtSecret({ NODE_ENV: 'production' })).toThrow(/JWT_SECRET/i);
    expect(() => resolveJwtSecret({ NODE_ENV: 'production', JWT_SECRET: 'troppo_corta' })).toThrow(/32 caratteri/i);

    const strongSecret = 'a_very_strong_production_jwt_secret_key_2026!';
    expect(resolveJwtSecret({ NODE_ENV: 'production', JWT_SECRET: strongSecret })).toEqual(strongSecret);
    expect(resolveJwtSecret({ NODE_ENV: 'test' })).toBeTruthy();
  });

  test('4. Rate limiter restituisce 429 Too Many Requests oltre la soglia configurata', async () => {
    const miniApp = express();
    const limiter = createRateLimiter({
      windowMs: 60_000,
      limit: 2,
      message: 'Limite richieste superato.',
      skipInTest: false
    });
    miniApp.post('/limited', limiter, (_req, res) => {
      res.json({ ok: true });
    });

    expect((await request(miniApp).post('/limited')).statusCode).toEqual(200);
    expect((await request(miniApp).post('/limited')).statusCode).toEqual(200);

    const blocked = await request(miniApp).post('/limited');
    expect(blocked.statusCode).toEqual(429);
    expect(blocked.body).toEqual({ error: 'Limite richieste superato.' });
  });

  test('5. Payload JSON oltre 50kb restituisce 413 e JSON malformato restituisce 400', async () => {
    const largeRes = await request(app)
      .post('/api/auth/login')
      .send({ usernameOrEmail: 'sec_tester', password: 'x'.repeat(60 * 1024) });
    expect(largeRes.statusCode).toEqual(413);
    expect(largeRes.body.error).toMatch(/troppo grande/i);

    const malformedRes = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"usernameOrEmail": "broken"');
    expect(malformedRes.statusCode).toEqual(400);
    expect(malformedRes.body.error).toMatch(/JSON non valido/i);
  });

  test('6. Upload avatar rifiuta tipi non consentiti con 400 e file > 2MB con 413', async () => {
    const invalidTypeRes = await request(app)
      .post('/api/users/avatar')
      .set('Authorization', `Bearer ${userToken}`)
      .attach('avatar', Buffer.from('<script>alert(1)</script>'), {
        filename: 'evil.html',
        contentType: 'text/html'
      });
    expect(invalidTypeRes.statusCode).toEqual(400);
    expect(invalidTypeRes.body.error).toMatch(/Solo i file immagine/i);

    const spoofedMimeRes = await request(app)
      .post('/api/users/avatar')
      .set('Authorization', `Bearer ${userToken}`)
      .attach('avatar', Buffer.from('not really a jpeg'), {
        filename: 'avatar.jpg',
        contentType: 'text/plain'
      });
    expect(spoofedMimeRes.statusCode).toEqual(400);

    const oversizedBuffer = Buffer.alloc(2 * 1024 * 1024 + 1024, 0xff);
    const oversizedRes = await request(app)
      .post('/api/users/avatar')
      .set('Authorization', `Bearer ${userToken}`)
      .attach('avatar', oversizedBuffer, {
        filename: 'big.png',
        contentType: 'image/png'
      });
    expect(oversizedRes.statusCode).toEqual(413);
    expect(oversizedRes.body.error).toMatch(/2 MB/i);
  });

  test('7. GET /api/users/profile/:id nasconde email ai guest, la mostra solo al proprietario e valida :id', async () => {
    const publicRes = await request(app).get(`/api/users/profile/${userId}`);
    expect(publicRes.statusCode).toEqual(200);
    expect(publicRes.body.user).toHaveProperty('username', 'sec_tester');
    expect(publicRes.body.user).not.toHaveProperty('email');

    const ownRes = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${userToken}`);
    expect(ownRes.statusCode).toEqual(200);
    expect(ownRes.body.user).toHaveProperty('email', 'sec.tester@test.it');

    const invalidIdRes = await request(app).get('/api/users/profile/not-a-number');
    expect(invalidIdRes.statusCode).toEqual(400);
  });
});
