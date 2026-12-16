import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { LeaderboardEntry } from '../types';
import { PixelTrophyGold, PixelTrophySilver, PixelTrophyBronze } from '../components/PixelIcons';
import { Trophy } from 'lucide-react';

interface PodiumSlotConfig {
  rank: 1 | 2 | 3;
  tier: 'gold' | 'silver' | 'bronze';
  entry?: LeaderboardEntry;
  Icon: React.FC;
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const data = await api.getLeaderboard();
        setLeaderboard(data.leaderboard || []);
      } catch (err: any) {
        setError(err.message || 'Errore nel caricamento classifica');
      } finally {
        setLoading(false);
      }
    }
    fetchLeaderboard();
  }, []);

  const podiumSlots: PodiumSlotConfig[] = [
    { rank: 2, tier: 'silver', entry: leaderboard[1], Icon: PixelTrophySilver },
    { rank: 1, tier: 'gold', entry: leaderboard[0], Icon: PixelTrophyGold },
    { rank: 3, tier: 'bronze', entry: leaderboard[2], Icon: PixelTrophyBronze }
  ];

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto' }}>
      {/* Title Header */}
      <div className="cyber-stat-card" style={{ marginBottom: '2.5rem', textAlign: 'center', padding: '2.5rem 1.5rem', border: '2px solid var(--neon-gold)' }}>
        <div className="hud-tag hud-tag-gold" style={{ marginBottom: '0.8rem' }}>
          <Trophy size={14} /> HALL OF FAME // GLOBAL HIGH SCORES
        </div>
        <h1 className="page-title-neon" style={{ fontSize: 'clamp(1.6rem, 5.8vw, 2.6rem)', color: '#ffffff' }}>CLASSIFICA GIOCATORI</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '650px', margin: '0.4rem auto 0' }}>
          I migliori risolutori di enigmi regolati ordinati per numero di enigmi risolti con successo e minore media tentativi.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)', fontFamily: 'var(--font-hud)' }}>CARICAMENTO CLASSIFICA IN CORSO...</div>
      ) : leaderboard.length === 0 ? (
        <div className="cyber-stat-card" style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-muted)' }}>
          Nessun giocatore ha ancora completato sfide in classifica.
        </div>
      ) : (
        <>
          {/* Top 3 Hologram Stage Podium */}
          <section className="podium-stage" aria-label="Podio Top 3">
            <div className="podium-holo-grid">
              {podiumSlots.map(({ rank, tier, entry, Icon }) => {
                if (!entry) {
                  return <div key={rank} className="podium-holo-empty" aria-hidden="true" />;
                }

                const solved = entry.riddles_solved ?? entry.solved_count ?? 0;
                const avgLabel = entry.avg_attempts != null ? `${Number(entry.avg_attempts).toFixed(1)} avg` : '-';

                return (
                  <div key={rank} className={`podium-holo-slot podium-holo-${tier}`}>
                    <div className="podium-holo-player">
                      <div className="podium-holo-avatar-wrap">
                        <div className="podium-holo-avatar">
                          {entry.avatar_url ? (
                            <img src={entry.avatar_url} alt={entry.username} className="avatar-img" />
                          ) : (
                            <span>{entry.username ? entry.username.charAt(0).toUpperCase() : 'U'}</span>
                          )}
                        </div>
                        <div className="podium-holo-trophy" aria-hidden="true">
                          <Icon />
                        </div>
                      </div>

                      <h3 className="podium-holo-username" title={entry.username}>
                        {entry.username}
                      </h3>
                      <div className="podium-holo-solved">
                        {solved} {solved === 1 ? 'risolto' : 'risolti'}
                      </div>
                    </div>

                    <div className="podium-holo-pedestal">
                      <div className="podium-holo-top" />
                      <div className="podium-holo-body">
                        <span className="podium-holo-rank">#{rank}</span>
                        <span className="podium-holo-avg">{avgLabel}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Full High Scores Arcade Table */}
          <div className="cyber-stat-card" style={{ padding: 'clamp(0.75rem, 2.5vw, 1.2rem)' }}>
            <div className="table-responsive">
              <table className="cyber-table">
                <thead>
                  <tr>
                    <th style={{ width: '72px' }}>RANK</th>
                    <th>GIOCATORE</th>
                    <th style={{ textAlign: 'center' }}>ENIGMI RISOLTI</th>
                    <th style={{ textAlign: 'center' }}>TENTATIVI MEDI</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((item, index) => {
                    const rank = index + 1;
                    const solved = item.riddles_solved ?? item.solved_count ?? 0;
                    const avatarRankClass =
                      rank === 1 ? 'avatar-rank-gold' :
                      rank === 2 ? 'avatar-rank-silver' :
                      rank === 3 ? 'avatar-rank-bronze' : '';

                    return (
                      <tr key={item.user_id || index}>
                        <td style={{ fontWeight: 900, fontFamily: 'var(--font-hud)', fontSize: '1.1rem' }}>
                          {rank === 1 && <span style={{ color: 'var(--neon-gold)' }}>#1</span>}
                          {rank === 2 && <span style={{ color: '#34d399' }}>#2</span>}
                          {rank === 3 && <span style={{ color: '#c084fc' }}>#3</span>}
                          {rank > 3 && <span style={{ color: 'var(--text-muted)' }}>#{rank}</span>}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                            <div className={`avatar-pixel-frame ${avatarRankClass}`} style={{ width: '36px', height: '36px' }}>
                              {item.avatar_url ? (
                                <img src={item.avatar_url} alt={item.username} className="avatar-img" />
                              ) : (
                                <span className="avatar-placeholder-pixel">
                                  {item.username ? item.username.charAt(0).toUpperCase() : 'U'}
                                </span>
                              )}
                            </div>
                            <div>
                              <div style={{ fontWeight: 800, color: '#ffffff' }}>{item.username}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 800, color: 'var(--neon-green)', fontFamily: 'var(--font-hud)' }}>
                          {solved}
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 800, color: 'var(--neon-cyan)', fontFamily: 'var(--font-hud)' }}>
                          {item.avg_attempts != null ? Number(item.avg_attempts).toFixed(1) : '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
