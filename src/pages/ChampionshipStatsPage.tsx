import { useParams, useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { StandingsTable } from '../components/standings/StandingsTable';
import { HeadToHeadMatrix } from '../components/stats/HeadToHeadMatrix';
import { EmptyState } from '../components/ui/EmptyState';
import { computeStandings } from '../utils/stats';
import { formatDate, formatShortDate } from '../utils/formatting';
import type { AppState } from '../store/types';
import { useState } from 'react';

export function ChampionshipStatsPage({ store }: { store: AppState }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { championships, matches, players, sessions } = store;
  const [tab, setTab] = useState<'standings' | 'h2h' | 'sessions'>('standings');

  const champ = championships.find(c => c.id === id);
  const champMatches = matches.filter(m => m.championshipId === id);
  const champSessions = sessions.filter(s => s.championshipId === id).sort((a, b) => b.date.localeCompare(a.date));
  const standings = champ ? computeStandings(champMatches, players) : [];

  if (!champ) {
    return <AppShell title="Estadísticas"><EmptyState icon="❓" title="Campeonato no encontrado" /></AppShell>;
  }

  return (
    <AppShell title={champ.name}>
      <div className="space-y-4">
        <Card className="bg-gradient-to-br from-green-900/40 to-slate-800">
          <p className="text-xs text-slate-400">
            {formatShortDate(champ.startDate)} – {formatShortDate(champ.endDate)} · {champ.targetPoints} pts
          </p>
          <p className="text-sm text-slate-300 mt-1">
            {champSessions.length} sesiones · {champMatches.length} partidos
          </p>
        </Card>

        <div className="flex gap-1 bg-slate-800 rounded-xl p-1">
          {(['standings', 'h2h', 'sessions'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${
                tab === t ? 'bg-green-600 text-white' : 'text-slate-400'
              }`}
            >
              {t === 'standings' ? 'Ranking' : t === 'h2h' ? 'H2H' : 'Sesiones'}
            </button>
          ))}
        </div>

        {tab === 'standings' && (
          standings.length === 0
            ? <EmptyState icon="📋" title="Sin partidos aún" />
            : <StandingsTable standings={standings} players={players} />
        )}

        {tab === 'h2h' && (
          champMatches.length === 0
            ? <EmptyState icon="📊" title="Sin datos" />
            : (
              <Card>
                <HeadToHeadMatrix
                  players={players.filter(p => champMatches.some(m => [...m.teamA, ...m.teamB].includes(p.id)))}
                  matches={champMatches}
                />
              </Card>
            )
        )}

        {tab === 'sessions' && (
          champSessions.length === 0
            ? <EmptyState icon="📅" title="Sin sesiones" />
            : (
              <div className="space-y-2">
                {champSessions.map(s => {
                  const sm = champMatches.filter(m => m.sessionId === s.id);
                  return (
                    <Card key={s.id} onClick={() => navigate(`/sessions/${s.id}`)}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-white text-sm">{formatDate(s.date)}</p>
                          <p className="text-xs text-slate-400">{sm.length} partidos</p>
                        </div>
                        <span className="text-slate-500">›</span>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )
        )}
      </div>
    </AppShell>
  );
}
