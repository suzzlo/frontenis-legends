import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { TeamBuilder, type TeamAssignment } from '../components/match/TeamBuilder';
import { ScoreInput } from '../components/match/ScoreInput';
import { Card } from '../components/ui/Card';
import { MatchCard } from '../components/match/MatchCard';
import { isValidScore, deriveWinner } from '../utils/stats';
import { todayISO } from '../utils/formatting';
import type { Match } from '../types';
import type { AppState } from '../store/types';

interface NewSessionPageProps {
  store: AppState;
  addSession: (data: { championshipId: string; date: string; notes?: string }) => Promise<{ id: string }>;
  addMatchesBatch: (matches: Omit<Match, 'id'>[]) => Promise<void>;
}

interface DraftMatch {
  assignment: TeamAssignment;
  scoreA: number | '';
  scoreB: number | '';
}

function emptyDraft(players: { id: string }[]): DraftMatch {
  const assignment: TeamAssignment = {};
  players.forEach(p => { assignment[p.id] = null; });
  return { assignment, scoreA: '', scoreB: '' };
}

type Step = 'date' | 'matches' | 'review';

export function NewSessionPage({ store, addSession, addMatchesBatch }: NewSessionPageProps) {
  const navigate = useNavigate();
  const { players, championships } = store;
  const active = championships.find(c => c.isActive);
  const activePlayers = players.filter(p => p.active);

  const [date, setDate] = useState(todayISO());
  const [notes, setNotes] = useState('');
  const [step, setStep] = useState<Step>('date');
  const [drafts, setDrafts] = useState<DraftMatch[]>([emptyDraft(activePlayers)]);
  const [currentDraftIdx, setCurrentDraftIdx] = useState(0);
  const [saving, setSaving] = useState(false);

  const target = active?.targetPoints ?? 15;
  const draft = drafts[currentDraftIdx];

  const teamA = activePlayers.filter(p => draft.assignment[p.id] === 'A');
  const teamB = activePlayers.filter(p => draft.assignment[p.id] === 'B');
  const teamsOk = teamA.length === 2 && teamB.length === 2;
  const scoreOk = draft.scoreA !== '' && draft.scoreB !== '' &&
    isValidScore(Number(draft.scoreA), Number(draft.scoreB), target);
  const currentMatchOk = teamsOk && scoreOk;

  const updateDraft = (patch: Partial<DraftMatch>) => {
    setDrafts(prev => prev.map((d, i) => i === currentDraftIdx ? { ...d, ...patch } : d));
  };

  const addAnotherMatch = () => {
    const next = emptyDraft(activePlayers);
    // Pre-assign same players
    Object.keys(draft.assignment).forEach(id => {
      next.assignment[id] = draft.assignment[id];
    });
    setDrafts(prev => [...prev, next]);
    setCurrentDraftIdx(prev => prev + 1);
  };

  const removeDraft = (idx: number) => {
    setDrafts(prev => prev.filter((_, i) => i !== idx));
    setCurrentDraftIdx(prev => Math.min(prev, drafts.length - 2));
  };

  const toMatchPartials = (): Omit<Match, 'id' | 'sessionId'>[] =>
    drafts.map((d, i) => {
      const sA = Number(d.scoreA);
      const sB = Number(d.scoreB);
      return {
        championshipId: active!.id,
        order: i + 1,
        teamA: activePlayers.filter(p => d.assignment[p.id] === 'A').map(p => p.id),
        teamB: activePlayers.filter(p => d.assignment[p.id] === 'B').map(p => p.id),
        scoreA: sA,
        scoreB: sB,
        winner: deriveWinner(sA, sB),
      };
    });

  const save = async () => {
    if (!active) return;
    setSaving(true);
    try {
      const session = await addSession({ championshipId: active.id, date, notes: notes || undefined });
      const matchPartials = toMatchPartials();
      await addMatchesBatch(matchPartials.map(m => ({ ...m, sessionId: session.id })));
      navigate('/sessions');
    } catch (e) {
      console.error(e);
      setSaving(false);
    }
  };

  if (!active) {
    return (
      <AppShell title="Nueva Sesión">
        <p className="text-slate-400 text-center mt-8">No hay campeonato activo.</p>
      </AppShell>
    );
  }

  if (step === 'date') {
    return (
      <AppShell title="Nueva Sesión">
        <div className="space-y-6">
          <div>
            <label className="block text-sm text-slate-300 mb-2">Fecha de la sesión</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full bg-slate-800 text-white rounded-xl px-4 py-3 border border-slate-600 focus:outline-none focus:border-green-500"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-300 mb-2">Notas (opcional)</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={2}
              placeholder="Ej: Pista 3, condiciones especiales..."
              className="w-full bg-slate-800 text-white rounded-xl px-4 py-3 border border-slate-600 focus:outline-none focus:border-green-500 resize-none"
            />
          </div>
          <button
            onClick={() => setStep('matches')}
            className="w-full bg-green-600 text-white font-bold py-4 rounded-2xl"
          >
            Empezar partidos →
          </button>
        </div>
      </AppShell>
    );
  }

  if (step === 'matches') {
    return (
      <AppShell title={`Partido ${currentDraftIdx + 1} de ${drafts.length}`}>
        <div className="space-y-6">
          <div className="flex gap-2 justify-center">
            {drafts.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentDraftIdx(i)}
                className={`w-8 h-8 rounded-full text-sm font-bold transition-colors ${
                  i === currentDraftIdx ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <Card>
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Asignar equipos</h3>
            <TeamBuilder
              players={activePlayers}
              assignment={draft.assignment}
              onChange={assignment => updateDraft({ assignment })}
            />
          </Card>

          <Card>
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Resultado</h3>
            <ScoreInput
              scoreA={draft.scoreA}
              scoreB={draft.scoreB}
              target={target}
              onChangeA={scoreA => updateDraft({ scoreA })}
              onChangeB={scoreB => updateDraft({ scoreB })}
            />
          </Card>

          <div className="flex gap-3">
            {drafts.length > 1 && (
              <button
                onClick={() => removeDraft(currentDraftIdx)}
                className="flex-1 bg-red-900/50 text-red-400 border border-red-700 font-semibold py-3 rounded-xl"
              >
                Eliminar
              </button>
            )}
            {currentMatchOk && (
              <button
                onClick={addAnotherMatch}
                className="flex-1 bg-slate-700 text-white font-semibold py-3 rounded-xl"
              >
                + Añadir partido
              </button>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setStep('date')}
              className="flex-1 bg-slate-700 text-slate-300 font-semibold py-3 rounded-xl"
            >
              ← Atrás
            </button>
            <button
              onClick={() => setStep('review')}
              disabled={!drafts.every((_, i) => {
                const d = drafts[i];
                const aOk = activePlayers.filter(p => d.assignment[p.id] === 'A').length === 2;
                const bOk = activePlayers.filter(p => d.assignment[p.id] === 'B').length === 2;
                const sOk = d.scoreA !== '' && d.scoreB !== '' &&
                  isValidScore(Number(d.scoreA), Number(d.scoreB), target);
                return aOk && bOk && sOk;
              })}
              className="flex-1 bg-green-600 text-white font-bold py-3 rounded-xl disabled:opacity-40"
            >
              Revisar →
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  // Review step
  const matchPartials = toMatchPartials();
  return (
    <AppShell title="Confirmar sesión">
      <div className="space-y-5">
        <Card className="bg-green-900/30 border border-green-700">
          <p className="text-sm text-slate-300">
            <span className="font-semibold text-white">{date}</span>
            {notes && <> · {notes}</>}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            {matchPartials.length} partido{matchPartials.length !== 1 ? 's' : ''}
          </p>
        </Card>

        <div className="space-y-2">
          {matchPartials.map((m, i) => (
            <MatchCard
              key={i}
              match={{ ...m, id: '', sessionId: '' }}
              players={players}
              index={i + 1}
            />
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setStep('matches')}
            className="flex-1 bg-slate-700 text-slate-300 font-semibold py-3 rounded-xl"
          >
            ← Editar
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="flex-1 bg-green-600 text-white font-bold py-3 rounded-xl disabled:opacity-60"
          >
            {saving ? 'Guardando...' : '✓ Guardar sesión'}
          </button>
        </div>
      </div>
    </AppShell>
  );
}
