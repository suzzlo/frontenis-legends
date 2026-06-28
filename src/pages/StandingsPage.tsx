import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { StandingsTable } from '../components/standings/StandingsTable';
import { EmptyState } from '../components/ui/EmptyState';
import { computeStandings } from '../utils/stats';
import type { AppState } from '../store/types';

export function StandingsPage({ store }: { store: AppState }) {
  const navigate = useNavigate();
  const { championships, matches, players } = store;
  const active = championships.find(c => c.isActive);
  const activeMatches = matches.filter(m => m.championshipId === active?.id);
  const standings = active ? computeStandings(activeMatches, players) : [];

  return (
    <AppShell
      title="Ranking"
      headerRight={
        active ? (
          <button
            onClick={() => navigate(`/stats/championship/${active.id}`)}
            className="text-sm text-green-400"
          >
            Estadísticas →
          </button>
        ) : undefined
      }
    >
      {!active ? (
        <EmptyState icon="🏆" title="No hay campeonato activo" />
      ) : standings.length === 0 ? (
        <EmptyState
          icon="📋"
          title="Sin partidos aún"
          description="Registra partidos para ver el ranking"
        />
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-slate-400">{active.name}</p>
          <StandingsTable standings={standings} players={players} />
        </div>
      )}
    </AppShell>
  );
}
