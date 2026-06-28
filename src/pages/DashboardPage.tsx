import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { MatchCard } from '../components/match/MatchCard';
import { EmptyState } from '../components/ui/EmptyState';
import { StandingsTable } from '../components/standings/StandingsTable';
import { computeStandings } from '../utils/stats';
import { formatDate, formatShortDate } from '../utils/formatting';
import type { AppState } from '../store/types';

interface DashboardPageProps {
  store: AppState;
}

export function DashboardPage({ store }: DashboardPageProps) {
  const navigate = useNavigate();
  const { championships, sessions, matches, players } = store;
  const active = championships.find(c => c.isActive);
  const activeSessions = sessions.filter(s => s.championshipId === active?.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const latestSession = activeSessions[0];
  const latestMatches = latestSession
    ? matches.filter(m => m.sessionId === latestSession.id).sort((a, b) => a.order - b.order)
    : [];
  const activeMatches = matches.filter(m => m.championshipId === active?.id);
  const standings = active ? computeStandings(activeMatches, players).slice(0, 3) : [];

  return (
    <AppShell title="Frontenis Legends">
      {!active ? (
        <EmptyState
          icon="🏆"
          title="No hay campeonato activo"
          description="Crea un campeonato en Admin para empezar"
          action={
            <button
              onClick={() => navigate('/admin')}
              className="bg-green-600 text-white px-6 py-3 rounded-xl font-semibold"
            >
              Ir a Admin
            </button>
          }
        />
      ) : (
        <div className="space-y-5">
          <Card className="bg-gradient-to-br from-green-900/50 to-slate-800">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-green-400 font-semibold uppercase tracking-wide mb-1">Campeonato activo</p>
                <h2 className="text-xl font-bold text-white">{active.name}</h2>
                <p className="text-sm text-slate-400 mt-1">
                  {formatShortDate(active.startDate)} – {formatShortDate(active.endDate)}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeSessions.length} sesiones · {activeMatches.length} partidos
                </p>
              </div>
              <span className="text-3xl">🏆</span>
            </div>
          </Card>

          {latestSession && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-slate-300">Última sesión</h3>
                <button
                  onClick={() => navigate(`/sessions/${latestSession.id}`)}
                  className="text-xs text-green-400"
                >
                  Ver todo →
                </button>
              </div>
              <Card>
                <p className="text-xs text-slate-400 mb-3">{formatDate(latestSession.date)}</p>
                <div className="space-y-2">
                  {latestMatches.map((m, i) => (
                    <MatchCard key={m.id} match={m} players={players} index={i + 1} />
                  ))}
                </div>
              </Card>
            </div>
          )}

          {standings.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-slate-300">Top 3 Ranking</h3>
                <button onClick={() => navigate('/standings')} className="text-xs text-green-400">
                  Ver todo →
                </button>
              </div>
              <StandingsTable standings={standings} players={players} />
            </div>
          )}

          <button
            onClick={() => navigate('/sessions/new')}
            className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-2xl transition-colors text-base"
          >
            + Nueva Sesión
          </button>
        </div>
      )}
    </AppShell>
  );
}
