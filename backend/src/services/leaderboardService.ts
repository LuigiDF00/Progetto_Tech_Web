import { User, Riddle, Attempt } from '../models';

export interface AttemptMetricInput {
  id: number;
  riddle_id: number;
  is_solved: number;
  created_at?: Date | string;
}

export interface ComputedAttemptMetrics {
  solvedCount: number;
  totalAttempts: number;
  avgAttempts: number | null;
}

export interface LeaderboardUserEntry {
  user_id: number;
  username: string;
  avatar_url: string | null;
  solved_count: number;
  riddles_solved: number;
  created_count: number;
  riddles_created: number;
  avg_attempts: number | null;
}

export interface UserStatsResult {
  id: number;
  username: string;
  email?: string;
  first_name: string | null;
  last_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: Date;
  riddles_solved: number;
  riddles_created: number;
  solved_count: number;
  created_count: number;
  total_attempts: number;
  avg_attempts: number | null;
  stats: {
    solved_count: number;
    created_count: number;
    total_attempts: number;
    avg_attempts: number | null;
    riddles_solved: number;
    riddles_created: number;
  };
}

/**
 * Calcola gli enigmi distinti risolti e la media dei tentativi necessari fino alla prima risoluzione
 * (ignorando tentativi su enigmi mai risolti e tentativi successivi alla prima soluzione).
 */
export function computeAttemptMetrics(attempts: AttemptMetricInput[]): ComputedAttemptMetrics {
  const attemptsByRiddle = new Map<number, AttemptMetricInput[]>();

  for (const attempt of attempts) {
    const list = attemptsByRiddle.get(attempt.riddle_id) || [];
    list.push(attempt);
    attemptsByRiddle.set(attempt.riddle_id, list);
  }

  let solvedCount = 0;
  let attemptsToFirstSolveSum = 0;

  for (const riddleAttempts of attemptsByRiddle.values()) {
    riddleAttempts.sort((a, b) => {
      const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
      if (timeA !== timeB) {
        return timeA - timeB;
      }
      return a.id - b.id;
    });

    const firstSolveIndex = riddleAttempts.findIndex(a => a.is_solved === 1);
    if (firstSolveIndex !== -1) {
      solvedCount += 1;
      attemptsToFirstSolveSum += firstSolveIndex + 1;
    }
  }

  const avgAttempts = solvedCount > 0
    ? Number((attemptsToFirstSolveSum / solvedCount).toFixed(2))
    : null;

  return {
    solvedCount,
    totalAttempts: attempts.length,
    avgAttempts
  };
}

/**
 * Calcola e restituisce la classifica globale degli utenti con almeno 1 enigma risolto.
 */
export async function getGlobalLeaderboard(): Promise<LeaderboardUserEntry[]> {
  const users = await User.findAll({
    include: [
      {
        model: Riddle,
        as: 'riddles',
        attributes: ['id']
      },
      {
        model: Attempt,
        as: 'attempts',
        attributes: ['id', 'riddle_id', 'is_solved', 'created_at']
      }
    ]
  });

  const leaderboard: LeaderboardUserEntry[] = users
    .map(user => {
      const attempts = user.attempts || [];
      const riddles = user.riddles || [];
      const { solvedCount, avgAttempts } = computeAttemptMetrics(attempts);
      const createdCount = riddles.length;

      return {
        user_id: user.id,
        username: user.username,
        avatar_url: user.avatar_url,
        solved_count: solvedCount,
        riddles_solved: solvedCount,
        created_count: createdCount,
        riddles_created: createdCount,
        avg_attempts: avgAttempts
      };
    })
    .filter(entry => entry.solved_count > 0);

  leaderboard.sort((a, b) => {
    if (b.solved_count !== a.solved_count) {
      return b.solved_count - a.solved_count;
    }
    const avgA = a.avg_attempts ?? Number.POSITIVE_INFINITY;
    const avgB = b.avg_attempts ?? Number.POSITIVE_INFINITY;
    if (avgA !== avgB) {
      return avgA - avgB;
    }
    return a.username.localeCompare(b.username);
  });

  return leaderboard;
}

/**
 * Restituisce le statistiche dettagliate di un singolo utente tramite Modelli TypeScript
 */
export async function getUserStats(
  userId: number | string,
  options: { includePrivateFields?: boolean } = {}
): Promise<UserStatsResult | null> {
  const { includePrivateFields = false } = options;
  const attributes = includePrivateFields
    ? ['id', 'username', 'email', 'first_name', 'last_name', 'bio', 'avatar_url', 'created_at']
    : ['id', 'username', 'first_name', 'last_name', 'bio', 'avatar_url', 'created_at'];

  const user = await User.findByPk(userId, {
    attributes,
    include: [
      {
        model: Riddle,
        as: 'riddles',
        attributes: ['id']
      },
      {
        model: Attempt,
        as: 'attempts',
        attributes: ['id', 'riddle_id', 'is_solved', 'created_at']
      }
    ]
  });

  if (!user) return null;

  const attempts = user.attempts || [];
  const riddles = user.riddles || [];
  const { solvedCount, totalAttempts, avgAttempts } = computeAttemptMetrics(attempts);
  const createdCount = riddles.length;

  const result: UserStatsResult = {
    id: user.id,
    username: user.username,
    ...(includePrivateFields ? { email: user.email } : {}),
    first_name: user.first_name ?? null,
    last_name: user.last_name ?? null,
    bio: user.bio ?? null,
    avatar_url: user.avatar_url ?? null,
    created_at: user.created_at,
    riddles_solved: solvedCount,
    riddles_created: createdCount,
    solved_count: solvedCount,
    created_count: createdCount,
    total_attempts: totalAttempts,
    avg_attempts: avgAttempts,
    stats: {
      solved_count: solvedCount,
      created_count: createdCount,
      total_attempts: totalAttempts,
      avg_attempts: avgAttempts,
      riddles_solved: solvedCount,
      riddles_created: createdCount
    }
  };

  return result;
}

export default {
  computeAttemptMetrics,
  getGlobalLeaderboard,
  getUserStats
};
