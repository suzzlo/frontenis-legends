import { useParams, useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { MatchCard } from '../components/match/MatchCard';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDate } from '../utils/formatting';
import type { AppState } from '../store/types';

interface SessionDetailPageProps {
  store: AppState;
  removeSession: (id: string) => Promise<void>;
  removeMatch: (id: string) => Promise<void>;
}

export function SessionDetailPage({ store, removeSession, removeMatch }: SessionDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { sessions, matches, players } = store;

  const session = sessions.find(s => s.id === id);
  const sessionMatches = matches.filter(m => m.sessionId === id).sort((a, b) => a.order - b.order);

  if (!session) {
    return (
      <AppShell title="Sesión">
        <EmptyState icon="❓" title="Sesión no encontrada" />
      </AppShell>
    );
  }

  const handleDeleteSession = async () => {
    if (!confirm('¿Eliminar esta sesión y todos sus partidos?')) return;
    await removeSession(session.id);
    navigate('/sessions');
  };

  const handleDeleteMatch = async (matchId: string) => {
    if (!confirm('¿Eliminar este partido?')) return;
    await removeMatch(matchId);
  };

  return (
    <AppShell title={formatDate(session.date)}>
      <div className="space-y-4">
        {session.notes && (
          <p className="text-sm text-slate-400 italic">{session.notes}</p>
        )}

        <div className="space-y-2">
          {sessionMatches.map((m, i) => (
            <div key={m.id} className="relative">
              <MatchCard match={m} players={players} index={i + 1} />
              <button
                onClick={() => handleDeleteMatch(m.id)}
                className="absolute top-2 right-2 text-xs text-red-400 bg-red-900/30 px-2 py-1 rounded-lg"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <Card className="border border-red-900">
          <button
            onClick={handleDeleteSession}
            className="w-full text-red-400 font-semibold py-2 text-sm"
          >
            Eliminar sesión completa
          </button>
        </Card>
      </div>
    </AppShell>
  );
}
