import request from 'supertest';
import app from '../src/app';
import { sequelize } from '../src/models';

describe('RegexRiddle REST API & E2E Tests (Sequelize TypeScript)', () => {
  let userToken: string;
  let solverToken: string;
  let userId: number;
  let riddleId: number;

  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });

  test('1. GET /api/health deve restituire status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('status', 'ok');
  });

  test('2. POST /api/auth/register deve registrare un nuovo utente con nome e cognome', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'mario_dev',
        email: 'mario@test.it',
        first_name: 'Mario',
        last_name: 'Rossi',
        password: 'password123'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toHaveProperty('username', 'mario_dev');
    expect(res.body.user).toHaveProperty('first_name', 'Mario');
    expect(res.body.user).toHaveProperty('last_name', 'Rossi');

    userToken = res.body.token;
    userId = res.body.user.id;
  });

  test('3. POST /api/auth/register deve rifiutare username duplicato', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'mario_dev',
        email: 'altro@test.it',
        password: 'password123'
      });

    expect(res.statusCode).toEqual(409);
    expect(res.body).toHaveProperty('error');
  });

  test('4. POST /api/auth/login deve autenticare l\'utente correttamente', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        usernameOrEmail: 'mario_dev',
        password: 'password123'
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
  });

  test('5. POST /api/auth/login deve rifiutare password errata', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        usernameOrEmail: 'mario_dev',
        password: 'wrongpassword'
      });

    expect(res.statusCode).toEqual(401);
  });

  test('6. GET /api/auth/me con token valido deve restituire i dati utente', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.user).toHaveProperty('username', 'mario_dev');
    expect(res.body.user).toHaveProperty('first_name', 'Mario');
    expect(res.body.user).toHaveProperty('last_name', 'Rossi');
  });

  test('6b. PUT /api/users/profile deve aggiornare nome, cognome e bio e validare la lunghezza massima', async () => {
    const res = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        first_name: 'Mariano',
        last_name: 'Verdi',
        bio: 'Appassionato di espressioni regolari e sfide logiche.'
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body.user).toHaveProperty('first_name', 'Mariano');
    expect(res.body.user).toHaveProperty('last_name', 'Verdi');
    expect(res.body.user).toHaveProperty('bio', 'Appassionato di espressioni regolari e sfide logiche.');

    const invalidRes = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ bio: 'a'.repeat(281) });

    expect(invalidRes.statusCode).toEqual(400);
  });

  test('7. POST /api/riddles deve creare un nuovo enigma con successo', async () => {
    const res = await request(app)
      .post('/api/riddles')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Solo numeri di 4 cifre',
        description: 'Trova la regex che accetta esattamente 4 cifre numeriche.',
        secret_regex: '^[0-9]{4}$',
        public_pos_example: '1234',
        public_neg_example: 'abc',
        control_pos_strings: ['1000', '9999', '5555'],
        control_neg_strings: ['123', '12345', 'a123', '123b']
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('riddle_id');
    riddleId = res.body.riddle_id;
  });

  test('8. POST /api/riddles deve rifiutare se la regex segreta non soddisfa l\'esempio positivo', async () => {
    const res = await request(app)
      .post('/api/riddles')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Test Errato',
        description: 'Test',
        secret_regex: '^[a-z]+$',
        public_pos_example: '1234',
        public_neg_example: 'abc',
        control_pos_strings: ['abc'],
        control_neg_strings: ['123']
      });

    expect(res.statusCode).toEqual(400);
    expect(res.body.error).toContain('NON soddisfa l\'esempio positivo');
  });

  test('9. GET /api/riddles deve elencare gli enigmi pubblicati', async () => {
    const res = await request(app).get('/api/riddles');
    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body.riddles)).toBe(true);
    expect(res.body.riddles.length).toBeGreaterThan(0);
  });

  test('10. POST /api/riddles/:id/attempt deve bloccare l\'auto-risoluzione dell\'autore (403)', async () => {
    const res = await request(app)
      .post(`/api/riddles/${riddleId}/attempt`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        proposed_regex: '^[0-9]{4}$'
      });

    expect(res.statusCode).toEqual(403);
    expect(res.body.error).toContain('enigma creato da te');
  });

  test('11. POST /api/riddles/:id/attempt da altro utente con regex errata deve fallire la risoluzione', async () => {
    const solverRes = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'luigi_solver',
        email: 'luigi.solver@test.it',
        password: 'password123'
      });
    expect(solverRes.statusCode).toEqual(201);
    solverToken = solverRes.body.token;

    const res = await request(app)
      .post(`/api/riddles/${riddleId}/attempt`)
      .set('Authorization', `Bearer ${solverToken}`)
      .send({
        proposed_regex: '^[0-9]+$'
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body.result.is_solved).toBe(false);
    expect(res.body.result.pos_passed_count).toEqual(3);
    expect(res.body.result.neg_passed_count).toEqual(2);
    expect(res.body.result.neg_matched_count).toEqual(2);
  });

  test('12. POST /api/riddles/:id/attempt da altro utente con regex corretta deve risolvere l\'enigma', async () => {
    const res = await request(app)
      .post(`/api/riddles/${riddleId}/attempt`)
      .set('Authorization', `Bearer ${solverToken}`)
      .send({
        proposed_regex: '^\\d{4}$'
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body.result.is_solved).toBe(true);
    expect(res.body.result.pos_passed_count).toEqual(3);
    expect(res.body.result.neg_passed_count).toEqual(4);
    expect(res.body.result.neg_matched_count).toEqual(0);
  });

  test('13. GET /api/leaderboard deve escludere utenti con 0 risolti e calcolare la media corretta', async () => {
    // Un tentativo extra dopo la prima risoluzione non deve alterare la media (resta 2)
    await request(app)
      .post(`/api/riddles/${riddleId}/attempt`)
      .set('Authorization', `Bearer ${solverToken}`)
      .send({ proposed_regex: '^\\d{4}$' });

    const res = await request(app).get('/api/leaderboard');
    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body.leaderboard)).toBe(true);
    expect(res.body.leaderboard).toHaveLength(1);
    expect(res.body.leaderboard[0]).toHaveProperty('username', 'luigi_solver');
    expect(res.body.leaderboard[0]).toHaveProperty('solved_count', 1);
    expect(res.body.leaderboard[0]).toHaveProperty('avg_attempts', 2);
  });

  test('14. Gli utenti non autenticati (guest) devono ricevere 401 sulle azioni riservate', async () => {
    const createRes = await request(app).post('/api/riddles').send({ title: 'Test' });
    expect(createRes.statusCode).toEqual(401);

    const attemptRes = await request(app)
      .post(`/api/riddles/${riddleId}/attempt`)
      .send({ proposed_regex: '^\\d{4}$' });
    expect(attemptRes.statusCode).toEqual(401);

    const profileRes = await request(app)
      .put('/api/users/profile')
      .send({ bio: 'Guest bio' });
    expect(profileRes.statusCode).toEqual(401);
  });

  test('15. POST /api/riddles e POST /api/riddles/:id/attempt devono rifiutare pattern ReDoS (400)', async () => {
    const createRedosRes = await request(app)
      .post('/api/riddles')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Enigma ReDoS',
        description: 'Tentativo di creazione con regex vulnerabile',
        secret_regex: '(a+)+$',
        public_pos_example: 'aaa',
        public_neg_example: 'bbb',
        control_pos_strings: ['aaaa'],
        control_neg_strings: ['bbbb']
      });

    expect(createRedosRes.statusCode).toEqual(400);
    expect(createRedosRes.body.error).toMatch(/ReDoS/i);

    const attemptRedosRes = await request(app)
      .post(`/api/riddles/${riddleId}/attempt`)
      .set('Authorization', `Bearer ${solverToken}`)
      .send({
        proposed_regex: '([a-zA-Z]+)*$'
      });

    expect(attemptRedosRes.statusCode).toEqual(400);
    expect(attemptRedosRes.body.error).toMatch(/ReDoS/i);
  });
});
