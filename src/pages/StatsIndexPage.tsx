import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { PlayerChip } from '../components/ui/PlayerChip';
import type { AppState } from '../store/types';

export function StatsIndexPage({ store }: { store: AppState }) {
  const navigate = useNavigate();
  const { championships, players } = store;

  return (
    <AppShell title="Estadísticas">
      <div className="space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Campeonatos</h3>
          <div className="space-y-2">
            {championships.length === 0 ? (
              <p className="text-sm text-slate-500">Sin campeonatos</p>
            ) : championships.map(c => (
              <Card key={c.id} onClick={() => navigate(`/stats/championship/${c.id}`)}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white text-sm">{c.name}</p>
                    {c.isActive && (
                      <span className="text-xs text-green-400">● Activo</span>
                    )}
                  </div>
                  <span className="text-slate-500">›</span>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Jugadores</h3>
          <div className="space-y-2">
            {players.filter(p => p.active).map(p => (
              <Card key={p.id} onClick={() => navigate(`/stats/player/${p.id}`)}>
                <div className="flex items-center justify-between">
                  <PlayerChip player={p} size="sm" />
                  <span className="text-slate-500">›</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
