import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { MatchCard } from '../components/match/MatchCard';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDate } from '../utils/formatting';
import type { AppState } from '../store/types';
import { useState } from 'react';

export function SessionsPage({ store }: { store: AppState }) {
  const navigate = useNavigate();
  const { championships, sessions, matches, players } = store;
  const [expanded, setExpanded] = useState<string | null>(null);

  const active = championships.find(c => c.isActive);
  const activeSessions = sessions
    .filter(s => s.championshipId === active?.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <AppShell title="Sesiones">
      {!active ? (
        <EmptyState icon="🏆" title="No hay campeonato activo" />
      ) : activeSessions.length === 0 ? (
        <EmptyState
          icon="🎾"
          title="Sin sesiones aún"
          description="Registra vuestra primera sesión semanal"
          action={
            <button
              onClick={() => navigate('/sessions/new')}
              className="bg-green-600 text-white px-6 py-3 rounded-xl font-semibold"
            >
              + Nueva Sesión
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {activeSessions.map(session => {
            const sessionMatches = matches
              .filter(m => m.sessionId === session.id)
              .sort((a, b) => a.order - b.order);
            const isOpen = expanded === session.id;

            return (
              <Card key={session.id} onClick={() => setExpanded(isOpen ? null : session.id)}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white">{formatDate(session.date)}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {sessionMatches.length} partido{sessionMatches.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={e => { e.stopPropagation(); navigate(`/sessions/${session.id}`); }}
                      className="text-xs text-green-400 px-2 py-1 rounded-lg border border-green-600"
                    >
                      Editar
                    </button>
                    <span className="text-slate-400">{isOpen ? '▲' : '▼'}</span>
                  </div>
                </div>
                {isOpen && sessionMatches.length > 0 && (
                  <div className="mt-3 space-y-2 border-t border-slate-700 pt-3">
                    {sessionMatches.map((m, i) => (
                      <MatchCard key={m.id} match={m} players={players} index={i + 1} />
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
          <button
            onClick={() => navigate('/sessions/new')}
            className="w-full bg-green-600 text-white font-bold py-4 rounded-2xl"
          >
            + Nueva Sesión
          </button>
        </div>
      )}
    </AppShell>
  );
}
