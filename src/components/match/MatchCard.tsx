import type { Match, Player } from '../../types';
import { PlayerChip } from '../ui/PlayerChip';
import { ScoreBadge } from '../ui/ScoreBadge';

interface MatchCardProps {
  match: Match;
  players: Player[];
  index?: number;
}

function TeamRow({ ids, players, color }: { ids: string[]; players: Player[]; color: string }) {
  return (
    <div className={`flex items-center gap-2 ${color}`}>
      {ids.map(id => {
        const p = players.find(pl => pl.id === id);
        return p ? <PlayerChip key={id} player={p} size="sm" /> : null;
      })}
    </div>
  );
}

export function MatchCard({ match, players, index }: MatchCardProps) {
  return (
    <div className="bg-slate-700/50 rounded-xl p-3 flex items-center gap-3">
      {index !== undefined && (
        <span className="text-xs text-slate-500 w-5 text-center font-mono">#{index}</span>
      )}
      <div className="flex-1 min-w-0 space-y-1.5">
        <TeamRow ids={match.teamA} players={players} color="text-sky-300" />
        <TeamRow ids={match.teamB} players={players} color="text-red-300" />
      </div>
      <ScoreBadge scoreA={match.scoreA} scoreB={match.scoreB} winner={match.winner} />
    </div>
  );
}
