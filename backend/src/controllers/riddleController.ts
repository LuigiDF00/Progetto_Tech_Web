import { Request, Response, NextFunction } from 'express';
import { sequelize, Riddle, ControlString, Attempt, User } from '../models';
import regexService from '../services/regexService';

export async function createRiddle(req: Request, res: Response, next: NextFunction): Promise<void | Response> {
  const transaction = await sequelize.transaction();
  let transactionCompleted = false;
  try {
    if (!req.user) {
      await transaction.rollback();
      return res.status(401).json({ error: 'Utente non autenticato.' });
    }

    const {
      title,
      description,
      secret_regex,
      public_pos_example,
      public_neg_example,
      control_pos_strings,
      control_neg_strings
    } = req.body;

    if (!title || !description || !secret_regex || public_pos_example === undefined || public_neg_example === undefined) {
      await transaction.rollback();
      return res.status(400).json({ error: 'Tutti i campi principali dell\'enigma sono obbligatori.' });
    }

    let compiledRegex: RegExp;
    try {
      compiledRegex = regexService.compileRegex(secret_regex);
    } catch (err: any) {
      await transaction.rollback();
      return res.status(400).json({ error: `La Regex segreta non è valida: ${err.message}` });
    }

    const publicPosExample = String(public_pos_example);
    const publicNegExample = String(public_neg_example);

    const posStrings: string[] = Array.isArray(control_pos_strings)
      ? control_pos_strings.slice(0, 10).filter(s => s !== undefined && s !== null && String(s) !== '').map(s => String(s))
      : [];
    const negStrings: string[] = Array.isArray(control_neg_strings)
      ? control_neg_strings.slice(0, 10).filter(s => s !== undefined && s !== null && String(s) !== '').map(s => String(s))
      : [];

    if (posStrings.length === 0 || negStrings.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ error: 'Fornisci almeno 1 stringa di controllo positiva e 1 negativa.' });
    }

    try {
      if (!regexService.safeTestRegex(compiledRegex, publicPosExample)) {
        await transaction.rollback();
        return res.status(400).json({ error: 'La tua Regex segreta NON soddisfa l\'esempio positivo pubblico fornito.' });
      }

      if (regexService.safeTestRegex(compiledRegex, publicNegExample)) {
        await transaction.rollback();
        return res.status(400).json({ error: 'La tua Regex segreta soddisfa (erroneamente) l\'esempio negativo pubblico fornito.' });
      }

      for (const str of posStrings) {
        if (!regexService.safeTestRegex(compiledRegex, str)) {
          await transaction.rollback();
          return res.status(400).json({ error: `La tua Regex segreta non soddisfa la stringa di controllo positiva: "${str}"` });
        }
      }
      for (const str of negStrings) {
        if (regexService.safeTestRegex(compiledRegex, str)) {
          await transaction.rollback();
          return res.status(400).json({ error: `La tua Regex segreta soddisfa (erroneamente) la stringa di controllo negativa: "${str}"` });
        }
      }
    } catch (err: any) {
      await transaction.rollback();
      return res.status(400).json({ error: err.message });
    }

    const riddle = await Riddle.create({
      author_id: req.user.id,
      title: String(title).trim(),
      description: String(description).trim(),
      secret_regex: String(secret_regex).trim(),
      public_pos_example: String(public_pos_example),
      public_neg_example: String(public_neg_example)
    }, { transaction });

    const controlStringRecords = [
      ...posStrings.map(str => ({ riddle_id: riddle.id, string_value: str, is_positive: 1 })),
      ...negStrings.map(str => ({ riddle_id: riddle.id, string_value: str, is_positive: 0 }))
    ];

    await ControlString.bulkCreate(controlStringRecords, { transaction });

    await transaction.commit();
    transactionCompleted = true;

    res.status(201).json({
      message: 'Enigma creato con successo!',
      riddle_id: riddle.id
    });
  } catch (err) {
    if (!transactionCompleted) {
      await transaction.rollback();
    }
    next(err);
  }
}

export async function getAllRiddles(req: Request, res: Response, next: NextFunction): Promise<void | Response> {
  try {
    const userId = req.user ? req.user.id : null;

    const riddles = await Riddle.findAll({
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'username', 'first_name', 'last_name', 'avatar_url']
        },
        {
          model: Attempt,
          as: 'attempts',
          attributes: ['id', 'user_id', 'is_solved']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    const formattedRiddles = riddles.map(r => {
      const attempts = r.attempts || [];
      const solvedAttempts = attempts.filter(a => a.is_solved === 1);
      const uniqueSolvedUsers = new Set(solvedAttempts.map(a => a.user_id));
      const isSolvedByCurrentUser = userId ? attempts.some(a => a.user_id === userId && a.is_solved === 1) : false;

      const authorFullName = r.author
        ? [r.author.first_name, r.author.last_name].filter(Boolean).join(' ').trim() || null
        : null;

      return {
        id: r.id,
        title: r.title,
        description: r.description,
        public_pos_example: r.public_pos_example,
        public_neg_example: r.public_neg_example,
        created_at: r.created_at,
        author_id: r.author_id,
        author_name: r.author ? r.author.username : 'Unknown',
        author_full_name: authorFullName,
        author_avatar: r.author ? r.author.avatar_url : null,
        total_attempts: attempts.length,
        solved_by_count: uniqueSolvedUsers.size,
        is_solved_by_current_user: isSolvedByCurrentUser ? 1 : 0
      };
    });

    res.json({ riddles: formattedRiddles });
  } catch (err) {
    next(err);
  }
}

export async function getRiddleById(req: Request, res: Response, next: NextFunction): Promise<void | Response> {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const riddleId = Number(rawId);
    if (!Number.isInteger(riddleId) || riddleId <= 0) {
      return res.status(400).json({ error: 'ID enigma non valido.' });
    }
    const userId = req.user ? req.user.id : null;

    const riddle = await Riddle.findByPk(riddleId, {
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'username', 'first_name', 'last_name', 'avatar_url']
        }
      ]
    });

    if (!riddle) {
      return res.status(404).json({ error: 'Enigma non trovato.' });
    }

    let isSolved = false;
    let userAttempts: any[] = [];

    if (userId) {
      const attempts = await Attempt.findAll({
        where: { riddle_id: riddleId, user_id: userId },
        order: [['created_at', 'DESC']]
      });

      isSolved = attempts.some(a => a.is_solved === 1);
      userAttempts = attempts.map(a => ({
        proposed_regex: a.proposed_regex,
        pos_passed_count: a.pos_passed_count,
        total_pos_count: a.total_pos_count,
        neg_passed_count: a.neg_passed_count,
        neg_matched_count: a.total_neg_count - a.neg_passed_count,
        total_neg_count: a.total_neg_count,
        is_solved: a.is_solved,
        created_at: a.created_at
      }));
    }

    res.json({
      riddle: {
        id: riddle.id,
        title: riddle.title,
        description: riddle.description,
        public_pos_example: riddle.public_pos_example,
        public_neg_example: riddle.public_neg_example,
        created_at: riddle.created_at,
        author_id: riddle.author_id,
        author_name: riddle.author ? riddle.author.username : 'Unknown',
        author_full_name: riddle.author
          ? [riddle.author.first_name, riddle.author.last_name].filter(Boolean).join(' ').trim() || null
          : null,
        author_avatar: riddle.author ? riddle.author.avatar_url : null,
        is_solved: isSolved
      },
      attempts: userAttempts
    });
  } catch (err) {
    next(err);
  }
}

export async function submitAttempt(req: Request, res: Response, next: NextFunction): Promise<void | Response> {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Utente non autenticato.' });
    }

    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const riddleId = Number(rawId);
    if (!Number.isInteger(riddleId) || riddleId <= 0) {
      return res.status(400).json({ error: 'ID enigma non valido.' });
    }
    const { proposed_regex } = req.body;

    if (!proposed_regex) {
      return res.status(400).json({ error: 'Inserisci un\'espressione regolare per il tentativo.' });
    }

    const riddle = await Riddle.findByPk(riddleId);
    if (!riddle) {
      return res.status(404).json({ error: 'Enigma non trovato.' });
    }

    if (riddle.author_id === req.user.id) {
      return res.status(403).json({ error: 'Non puoi inviare tentativi per un enigma creato da te.' });
    }

    const controlStrings = await ControlString.findAll({
      where: { riddle_id: riddleId }
    });

    let evalResult;
    try {
      evalResult = regexService.evaluateAttempt(proposed_regex, controlStrings);
    } catch (err: any) {
      return res.status(400).json({ error: err.message });
    }

    const isSolvedInt = evalResult.isSolved ? 1 : 0;

    await Attempt.create({
      user_id: req.user.id,
      riddle_id: Number(riddleId),
      proposed_regex: String(proposed_regex).trim(),
      pos_passed_count: evalResult.posPassedCount,
      neg_passed_count: evalResult.negPassedCount,
      total_pos_count: evalResult.totalPosCount,
      total_neg_count: evalResult.totalNegCount,
      is_solved: isSolvedInt
    });

    res.json({
      message: evalResult.isSolved 
        ? '🎉 Complimenti! La tua Regex soddisfa tutte le stringhe di controllo!' 
        : 'Soluzione non ancora corretta. Riprova!',
      result: {
        proposed_regex: String(proposed_regex).trim(),
        pos_passed_count: evalResult.posPassedCount,
        total_pos_count: evalResult.totalPosCount,
        neg_passed_count: evalResult.negPassedCount,
        neg_matched_count: evalResult.negMatchedCount,
        total_neg_count: evalResult.totalNegCount,
        is_solved: evalResult.isSolved
      }
    });
  } catch (err) {
    next(err);
  }
}

export default {
  createRiddle,
  getAllRiddles,
  getRiddleById,
  submitAttempt
};
