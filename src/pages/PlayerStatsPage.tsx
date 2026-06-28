import { useParams } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { PlayerChip } from '../components/ui/PlayerChip';
import { StatBar } from '../components/standings/StatBar';
import { EmptyState } from '../components/ui/EmptyState';
import { computePlayerStats, computeHeadToHead } from '../utils/stats';
import { pct } from '../utils/formatting';
import type { AppState } from '../store/types';

export function PlayerStatsPage({ store }: { store: AppState }) {
  const { id } = useParams<{ id: string }>();
  const { players, matches, championships } = store;

  const player = players.find(p => p.id === id);
  if (!player) {
    return <AppShell title="Jugador"><EmptyState icon="❓" title="Jugador no encontrado" /></AppShell>;
  }

  const careerStats = computePlayerStats(id!, matches.filter(m => m.winner !== null));
  const opponents = players.filter(p => p.id !== id && p.active);

  const perChamp = championships.map(c => {
    const cm = matches.filter(m => m.championshipId === c.id && m.winner !== null);
    const stats = computePlayerStats(id!, cm);
    if (stats.matchesPlayed === 0) return null;
    return { champ: c, stats };
  }).filter(Boolean) as { champ: typeof championships[0]; stats: ReturnType<typeof computePlayerStats> }[];

  return (
    <AppShell title={player.nickname || player.name}>
      <div className="space-y-5">
        <Card className="flex items-center gap-4 bg-gradient-to-br from-slate-700 to-slate-800">
          <PlayerChip player={player} size="lg" showName={false} />
          <div>
            <h2 className="text-xl font-bold text-white">{player.name}</h2>
            {player.nickname && <p className="text-slate-400 text-sm">"{player.nickname}"</p>}
          </div>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Carrera</h3>
          <div className="grid grid-cols-2 gap-4">
            <Stat label="Partidos" value={careerStats.matchesPlayed} />
            <Stat label="Victorias" value={careerStats.wins} color="text-green-400" />
            <Stat label="Derrotas" value={careerStats.losses} color="text-red-400" />
            <Stat label="Dif. puntos" value={careerStats.pointDiff >= 0 ? `+${careerStats.pointDiff}` : careerStats.pointDiff} color={careerStats.pointDiff >= 0 ? 'text-green-400' : 'text-red-400'} />
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-400">% victorias</span>
              <span className="text-xs font-bold text-white">{pct(careerStats.winRate)}</span>
            </div>
            <StatBar value={careerStats.winRate} />
          </div>
        </Card>

        {perChamp.length > 0 && (
          <Card>
            <h3 className="text-sm font-semibold text-slate-300 mb-3">Por campeonato</h3>
            <div className="space-y-2">
              {perChamp.map(({ champ, stats }) => (
                <div key={champ.id} className="bg-slate-700/50 rounded-xl p-3">
                  <p className="text-xs font-semibold text-slate-200 mb-2">{champ.name}</p>
                  <div className="flex gap-4 text-xs text-slate-400">
                    <span>{stats.matchesPlayed} partidos</span>
                    <span className="text-green-400">{stats.wins}W</span>
                    <span className="text-red-400">{stats.losses}L</span>
                    <span>{pct(stats.winRate)}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {opponents.length > 0 && (
          <Card>
            <h3 className="text-sm font-semibold text-slate-300 mb-3">Cabeza a cabeza (como rivales)</h3>
            <div className="space-y-2">
              {opponents.map(opp => {
                const h2h = computeHeadToHead(id!, opp.id, matches.filter(m => m.winner !== null));
                if (h2h.total === 0) return null;
                const winRate = h2h.total > 0 ? h2h.wins / h2h.total : 0;
                return (
                  <div key={opp.id} className="flex items-center gap-3">
                    <PlayerChip player={opp} size="sm" />
                    <div className="flex-1">
                      <StatBar value={winRate} color={winRate >= 0.5 ? 'bg-green-500' : 'bg-red-500'} />
                    </div>
                    <span className="text-xs font-mono text-slate-300 shrink-0">
                      {h2h.wins}/{h2h.losses}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}

function Stat({ label, value, color = 'text-white' }: { label: string; value: string | number; color?: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
}
