import type { PlayerStats, Player } from '../../types';
import { PlayerChip } from '../ui/PlayerChip';
import { StatBar } from './StatBar';
import { pct } from '../../utils/formatting';
import { useNavigate } from 'react-router-dom';

interface StandingsTableProps {
  standings: PlayerStats[];
  players: Player[];
}

const medals = ['🥇', '🥈', '🥉'];

export function StandingsTable({ standings, players }: StandingsTableProps) {
  const navigate = useNavigate();

  return (
    <div className="space-y-2">
      {standings.map((s, i) => {
        const player = players.find(p => p.id === s.playerId);
        if (!player) return null;
        return (
          <div
            key={s.playerId}
            className="bg-slate-800 rounded-xl p-3 flex items-center gap-3 cursor-pointer active:scale-95 transition-transform"
            onClick={() => navigate(`/stats/player/${s.playerId}`)}
          >
            <span className="text-xl w-7 text-center">{medals[i] ?? `${i + 1}`}</span>
            <div className="flex-1 min-w-0">
              <PlayerChip player={player} size="sm" />
              <div className="flex items-center gap-2 mt-1.5">
                <StatBar value={s.winRate} />
                <span className="text-xs text-slate-400">{pct(s.winRate)}</span>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-sm font-bold">
                <span className="text-green-400">{s.wins}</span>
                <span className="text-slate-500">W </span>
                <span className="text-red-400">{s.losses}</span>
                <span className="text-slate-500">L</span>
              </div>
              <div className="text-xs text-slate-400">
                {s.pointDiff >= 0 ? '+' : ''}{s.pointDiff} pts
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
