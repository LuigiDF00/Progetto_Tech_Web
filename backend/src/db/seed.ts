import bcrypt from 'bcryptjs';
import { sequelize, User, Riddle, ControlString, Attempt } from '../models';
import regexService from '../services/regexService';

interface SeedRiddleDefinition {
  authorKey: 'mario' | 'luigi' | 'peach' | 'gigi';
  title: string;
  description: string;
  secret_regex: string;
  public_pos_example: string;
  public_neg_example: string;
  control_pos: string[];
  control_neg: string[];
}

interface SeedAttemptDefinition {
  userKey: 'mario' | 'luigi' | 'peach' | 'gigi';
  riddleIndex: number;
  proposed_regex: string;
  expectedSolved: boolean;
}

const DEMO_RIDDLES: SeedRiddleDefinition[] = [
  {
    authorKey: 'mario',
    title: 'SOLO NUMERI DI 4 CIFRE',
    description: 'Trova la regex che accetta esclusivamente stringhe composte da esattamente 4 cifre numeriche.',
    secret_regex: '^[0-9]{4}$',
    public_pos_example: '2026',
    public_neg_example: '12345',
    control_pos: ['0000', '1234', '4829', '9999'],
    control_neg: ['123', '12345', '12a4', 'abcd', ' 1234']
  },
  {
    authorKey: 'luigi',
    title: 'MATCH EMAIL',
    description: 'Scrivi una regex per validare indirizzi email comuni nel formato nome@dominio.estensione.',
    secret_regex: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
    public_pos_example: 'luigi.bianchi@unina.it',
    public_neg_example: 'luigiemail.com',
    control_pos: ['user@test.com', 'admin@domain.it', 'dev.team+1@sub.example.org', 'mario_99@studio.eu'],
    control_neg: ['invalidemail', '@domain.it', 'user@domain', 'user@.com', 'user name@test.com']
  },
  {
    authorKey: 'peach',
    title: 'HEX COLOR CODES',
    description: 'Crea una regex per riconoscere codici colore esadecimali a 6 cifre nel formato #RRGGBB.',
    secret_regex: '^#[0-9a-fA-F]{6}$',
    public_pos_example: '#00f0ff',
    public_neg_example: '#833',
    control_pos: ['#ff0000', '#00FF00', '#1a2B3c', '#000000', '#FFFFFF'],
    control_neg: ['123456', '#fff', '#1234567', '#GG1122', '##89690']
  },
  {
    authorKey: 'gigi',
    title: 'DATA ISO (YYYY-MM-DD)',
    description: 'Individua la regex che accetta date in formato ISO 8601 (anno a 4 cifre, mese 01-12, giorno 01-31).',
    secret_regex: '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$',
    public_pos_example: '2026-04-20',
    public_neg_example: '2026-13-01',
    control_pos: ['2025-01-01', '2026-06-15', '1999-12-31', '2030-09-29'],
    control_neg: ['2026-00-10', '2026-13-15', '2026-05-00', '2026-05-32', '20-04-2026']
  },
  {
    authorKey: 'mario',
    title: 'TARGA ITALIANA',
    description: 'Scrivi una regex per validare una targa automobilistica italiana standard (2 lettere maiuscole, 3 cifre, 2 lettere maiuscole).',
    secret_regex: '^[A-Z]{2}[0-9]{3}[A-Z]{2}$',
    public_pos_example: 'AB123CD',
    public_neg_example: 'AB12CDE',
    control_pos: ['NA456XY', 'RM001ZZ', 'MI999AA', 'TO204KP'],
    control_neg: ['ab123cd', 'A123BCD', 'AB1234C', 'AB123C', '12ABC34']
  }
];

const DEMO_ATTEMPTS: SeedAttemptDefinition[] = [
  // luigi_code: 3 risolti, media 1.33 (1 + 2 + 1) / 3 -> #1
  { userKey: 'luigi', riddleIndex: 0, proposed_regex: '^[0-9]{4}$', expectedSolved: true },
  { userKey: 'luigi', riddleIndex: 2, proposed_regex: '^#[0-9a-f]+$', expectedSolved: false },
  { userKey: 'luigi', riddleIndex: 2, proposed_regex: '^#[0-9a-fA-F]{6}$', expectedSolved: true },
  { userKey: 'luigi', riddleIndex: 4, proposed_regex: '^[A-Z]{2}[0-9]{3}[A-Z]{2}$', expectedSolved: true },

  // peach_script: 2 risolti, media 1.50 (1 + 2) / 2 (+ 1 fallito su enigma non risolto) -> #2
  { userKey: 'peach', riddleIndex: 0, proposed_regex: '^\\d{4}$', expectedSolved: true },
  { userKey: 'peach', riddleIndex: 3, proposed_regex: '^[0-9]{4}-[0-9]{2}-[0-9]{2}$', expectedSolved: false },
  { userKey: 'peach', riddleIndex: 3, proposed_regex: '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$', expectedSolved: true },
  { userKey: 'peach', riddleIndex: 1, proposed_regex: '^.+@.+\\..+$', expectedSolved: false },

  // gigi: 2 risolti, media 2.00 (2 + 2) / 2 -> #3
  { userKey: 'gigi', riddleIndex: 0, proposed_regex: '[0-9]{4}', expectedSolved: false },
  { userKey: 'gigi', riddleIndex: 0, proposed_regex: '^[0-9]{4}$', expectedSolved: true },
  { userKey: 'gigi', riddleIndex: 2, proposed_regex: '^#[0-9a-f]{6}$', expectedSolved: false },
  { userKey: 'gigi', riddleIndex: 2, proposed_regex: '^#[0-9a-fA-F]{6}$', expectedSolved: true },

  // mario_dev: 1 risolto, media 1.00 (+ 1 fallito su enigma non risolto) -> #4
  { userKey: 'mario', riddleIndex: 2, proposed_regex: '^#[0-9a-fA-F]{6}$', expectedSolved: true },
  { userKey: 'mario', riddleIndex: 1, proposed_regex: '^[a-z]+@[a-z]+\\.[a-z]+$', expectedSolved: false }
];

function validateSeedRiddle(def: SeedRiddleDefinition): void {
  const compiled = regexService.compileRegex(def.secret_regex);

  if (!regexService.safeTestRegex(compiled, def.public_pos_example)) {
    throw new Error(`[seed] "${def.title}": public_pos_example "${def.public_pos_example}" non soddisfa secret_regex.`);
  }
  if (regexService.safeTestRegex(compiled, def.public_neg_example)) {
    throw new Error(`[seed] "${def.title}": public_neg_example "${def.public_neg_example}" soddisfa erroneamente secret_regex.`);
  }

  for (const pos of def.control_pos) {
    if (!regexService.safeTestRegex(compiled, pos)) {
      throw new Error(`[seed] "${def.title}": control_pos "${pos}" non soddisfa secret_regex.`);
    }
  }
  for (const neg of def.control_neg) {
    if (regexService.safeTestRegex(compiled, neg)) {
      throw new Error(`[seed] "${def.title}": control_neg "${neg}" soddisfa erroneamente secret_regex.`);
    }
  }
}

export async function seedDatabase(): Promise<void> {
  console.log('🌱 Popolamento database con dati demo validati (Sequelize TypeScript)...');

  for (const riddleDef of DEMO_RIDDLES) {
    validateSeedRiddle(riddleDef);
  }

  await sequelize.sync({ force: true });

  const passHash = bcrypt.hashSync('Password123!', 10);

  const users = {
    mario: await User.create({
      id: 1,
      username: 'mario_dev',
      email: 'mario@regexriddle.it',
      first_name: 'Mario',
      last_name: 'Rossi',
      bio: 'Full-stack developer appassionato di automi finiti e validazione testuale.',
      password_hash: passHash
    }),
    luigi: await User.create({
      id: 2,
      username: 'luigi_code',
      email: 'luigi@regexriddle.it',
      first_name: 'Luigi',
      last_name: 'Bianchi',
      bio: 'Backend engineer e cacciatore di pattern complessi su log e protocolli.',
      password_hash: passHash
    }),
    peach: await User.create({
      id: 3,
      username: 'peach_script',
      email: 'peach@regexriddle.it',
      first_name: 'Chiara',
      last_name: 'Esposito',
      bio: 'Frontend architect amante delle sfide logiche e del codice pulito.',
      password_hash: passHash
    }),
    gigi: await User.create({
      id: 4,
      username: 'gigi',
      email: 'gigi@regexriddle.it',
      first_name: 'Gigi',
      last_name: 'Verdi',
      bio: 'Studente di Informatica UniNA pronto a scalare la classifica RegexRiddle.',
      password_hash: passHash
    })
  };

  const createdRiddles: Array<{ riddle: Riddle; controls: Array<{ string_value: string; is_positive: number }> }> = [];

  for (let i = 0; i < DEMO_RIDDLES.length; i++) {
    const def = DEMO_RIDDLES[i];
    const author = users[def.authorKey];

    const riddle = await Riddle.create({
      id: i + 1,
      author_id: author.id,
      title: def.title,
      description: def.description,
      secret_regex: def.secret_regex,
      public_pos_example: def.public_pos_example,
      public_neg_example: def.public_neg_example
    });

    const controls = [
      ...def.control_pos.map(string_value => ({ riddle_id: riddle.id, string_value, is_positive: 1 })),
      ...def.control_neg.map(string_value => ({ riddle_id: riddle.id, string_value, is_positive: 0 }))
    ];

    await ControlString.bulkCreate(controls);
    createdRiddles.push({ riddle, controls });
  }

  const baseTimestamp = Date.now() - DEMO_ATTEMPTS.length * 60_000;

  for (let i = 0; i < DEMO_ATTEMPTS.length; i++) {
    const def = DEMO_ATTEMPTS[i];
    const user = users[def.userKey];
    const target = createdRiddles[def.riddleIndex];

    if (target.riddle.author_id === user.id) {
      throw new Error(`[seed] Auto-risoluzione non consentita per "${user.username}" su "${target.riddle.title}".`);
    }

    const evaluation = regexService.evaluateAttempt(def.proposed_regex, target.controls);
    if (evaluation.isSolved !== def.expectedSolved) {
      throw new Error(
        `[seed] Esito inatteso per tentativo #${i + 1} (${user.username} su "${target.riddle.title}"): atteso isSolved=${def.expectedSolved}, ottenuto ${evaluation.isSolved}.`
      );
    }

    await Attempt.create({
      user_id: user.id,
      riddle_id: target.riddle.id,
      proposed_regex: def.proposed_regex,
      pos_passed_count: evaluation.posPassedCount,
      neg_passed_count: evaluation.negPassedCount,
      total_pos_count: evaluation.totalPosCount,
      total_neg_count: evaluation.totalNegCount,
      is_solved: evaluation.isSolved ? 1 : 0,
      created_at: new Date(baseTimestamp + i * 60_000)
    });
  }

  console.log(
    `✅ Popolamento dati demo completato: ${Object.keys(users).length} utenti, ${createdRiddles.length} enigmi validati, ${DEMO_ATTEMPTS.length} tentativi.`
  );
}

if (require.main === module) {
  seedDatabase().catch(err => {
    console.error('❌ Errore durante il seeding:', err);
    process.exit(1);
  });
}

export default seedDatabase;
