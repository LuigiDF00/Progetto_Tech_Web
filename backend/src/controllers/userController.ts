import { Request, Response, NextFunction } from 'express';
import { User } from '../models';
import leaderboardService from '../services/leaderboardService';

export async function getProfile(req: Request, res: Response, next: NextFunction): Promise<void | Response> {
  try {
    const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    let targetUserId: number;

    if (rawId !== undefined) {
      const parsedId = Number(rawId);
      if (!Number.isInteger(parsedId) || parsedId <= 0) {
        return res.status(400).json({ error: 'ID Utente non valido.' });
      }
      targetUserId = parsedId;
    } else if (req.user) {
      targetUserId = req.user.id;
    } else {
      return res.status(400).json({ error: 'ID Utente non specificato.' });
    }

    const isOwner = Boolean(req.user && req.user.id === targetUserId);
    const stats = await leaderboardService.getUserStats(targetUserId, {
      includePrivateFields: isOwner
    });

    if (!stats) {
      return res.status(404).json({ error: 'Utente non trovato.' });
    }

    res.json({ user: stats });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: Request, res: Response, next: NextFunction): Promise<void | Response> {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Utente non autenticato.' });
    }

    const { first_name, last_name, bio } = req.body;
    const updates: { first_name?: string | null; last_name?: string | null; bio?: string | null } = {};

    if (first_name !== undefined) {
      const cleanFirstName = first_name === null ? null : String(first_name).trim() || null;
      if (cleanFirstName && cleanFirstName.length > 50) {
        return res.status(400).json({ error: 'Il nome non può superare i 50 caratteri.' });
      }
      updates.first_name = cleanFirstName;
    }

    if (last_name !== undefined) {
      const cleanLastName = last_name === null ? null : String(last_name).trim() || null;
      if (cleanLastName && cleanLastName.length > 50) {
        return res.status(400).json({ error: 'Il cognome non può superare i 50 caratteri.' });
      }
      updates.last_name = cleanLastName;
    }

    if (bio !== undefined) {
      const cleanBio = bio === null ? null : String(bio).trim() || null;
      if (cleanBio && cleanBio.length > 280) {
        return res.status(400).json({ error: 'La bio non può superare i 280 caratteri.' });
      }
      updates.bio = cleanBio;
    }

    await User.update(updates, { where: { id: req.user.id } });

    const updatedUser = await User.findByPk(req.user.id, {
      attributes: ['id', 'username', 'email', 'first_name', 'last_name', 'bio', 'avatar_url', 'created_at']
    });

    if (!updatedUser) {
      return res.status(404).json({ error: 'Utente non trovato.' });
    }

    res.json({
      message: 'Profilo aggiornato con successo.',
      user: updatedUser
    });
  } catch (err) {
    next(err);
  }
}

export async function uploadAvatar(req: Request, res: Response, next: NextFunction): Promise<void | Response> {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Utente non autenticato.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Nessun file caricato.' });
    }

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    await User.update(
      { avatar_url: avatarUrl },
      { where: { id: req.user.id } }
    );

    res.json({
      message: 'Avatar aggiornato con successo.',
      avatar_url: avatarUrl
    });
  } catch (err) {
    next(err);
  }
}

export default {
  getProfile,
  updateProfile,
  uploadAvatar
};
