import type { Player } from '../../types';
import { PlayerChip } from '../ui/PlayerChip';

export type TeamAssignment = Record<string, 'A' | 'B' | null>;

interface TeamBuilderProps {
  players: Player[];
  assignment: TeamAssignment;
  onChange: (assignment: TeamAssignment) => void;
}

export function TeamBuilder({ players, assignment, onChange }: TeamBuilderProps) {
  const teamA = players.filter(p => assignment[p.id] === 'A');
  const teamB = players.filter(p => assignment[p.id] === 'B');

  const cycle = (playerId: string) => {
    const current = assignment[playerId];
    const countA = Object.values(assignment).filter(v => v === 'A').length;
    const countB = Object.values(assignment).filter(v => v === 'B').length;

    let next: 'A' | 'B' | null;
    if (current === null) {
      next = countA < 2 ? 'A' : (countB < 2 ? 'B' : null);
    } else if (current === 'A') {
      next = countB < 2 ? 'B' : null;
    } else {
      next = null;
    }

    onChange({ ...assignment, [playerId]: next });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-center">
        <div className="text-sky-400">Equipo A ({teamA.length}/2)</div>
        <div className="text-red-400">Equipo B ({teamB.length}/2)</div>
      </div>

      <div className="flex flex-wrap gap-2 justify-center">
        {players.filter(p => p.active).map(p => {
          const team = assignment[p.id];
          const borderColor = team === 'A' ? 'border-sky-500 bg-sky-900/30' :
            team === 'B' ? 'border-red-500 bg-red-900/30' :
              'border-slate-600 bg-slate-700/30';
          const label = team ? `Equipo ${team}` : 'Sin asignar';

          return (
            <button
              key={p.id}
              onClick={() => cycle(p.id)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all ${borderColor} min-w-[72px]`}
            >
              <PlayerChip player={p} size="md" showName={false} />
              <span className="text-[10px] text-slate-300 truncate max-w-[64px]">
                {p.nickname || p.name.split(' ')[0]}
              </span>
              <span className={`text-[9px] font-semibold ${team === 'A' ? 'text-sky-400' : team === 'B' ? 'text-red-400' : 'text-slate-500'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
