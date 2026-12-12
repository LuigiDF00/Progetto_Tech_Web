import { computeAttemptMetrics } from '../src/services/leaderboardService';

describe('computeAttemptMetrics', () => {
  test('restituisce avgAttempts null e solvedCount 0 se non ci sono tentativi o risoluzioni', () => {
    expect(computeAttemptMetrics([])).toEqual({
      solvedCount: 0,
      totalAttempts: 0,
      avgAttempts: null
    });

    expect(
      computeAttemptMetrics([
        { id: 1, riddle_id: 10, is_solved: 0, created_at: '2026-01-01T10:00:00Z' },
        { id: 2, riddle_id: 10, is_solved: 0, created_at: '2026-01-01T10:01:00Z' }
      ])
    ).toEqual({
      solvedCount: 0,
      totalAttempts: 2,
      avgAttempts: null
    });
  });

  test('ignora i tentativi successivi alla prima risoluzione e quelli su enigmi mai risolti', () => {
    const result = computeAttemptMetrics([
      // Enigma 1: risolto al 2° tentativo, poi altri 2 tentativi extra ignorati
      { id: 1, riddle_id: 1, is_solved: 0, created_at: '2026-01-01T10:00:00Z' },
      { id: 2, riddle_id: 1, is_solved: 1, created_at: '2026-01-01T10:01:00Z' },
      { id: 3, riddle_id: 1, is_solved: 0, created_at: '2026-01-01T10:02:00Z' },
      { id: 4, riddle_id: 1, is_solved: 1, created_at: '2026-01-01T10:03:00Z' },
      // Enigma 2: risolto al 1° tentativo
      { id: 5, riddle_id: 2, is_solved: 1, created_at: '2026-01-01T10:04:00Z' },
      // Enigma 3: mai risolto (3 tentativi falliti) -> non penalizza la media sugli enigmi risolti
      { id: 6, riddle_id: 3, is_solved: 0, created_at: '2026-01-01T10:05:00Z' },
      { id: 7, riddle_id: 3, is_solved: 0, created_at: '2026-01-01T10:06:00Z' },
      { id: 8, riddle_id: 3, is_solved: 0, created_at: '2026-01-01T10:07:00Z' }
    ]);

    expect(result).toEqual({
      solvedCount: 2,
      totalAttempts: 8,
      avgAttempts: 1.5
    });
  });

  test('ordina cronologicamente i tentativi anche se arrivano fuori ordine', () => {
    const result = computeAttemptMetrics([
      { id: 12, riddle_id: 5, is_solved: 1, created_at: '2026-01-01T12:05:00Z' },
      { id: 10, riddle_id: 5, is_solved: 0, created_at: '2026-01-01T12:00:00Z' },
      { id: 11, riddle_id: 5, is_solved: 0, created_at: '2026-01-01T12:02:00Z' }
    ]);

    expect(result).toEqual({
      solvedCount: 1,
      totalAttempts: 3,
      avgAttempts: 3
    });
  });
});
