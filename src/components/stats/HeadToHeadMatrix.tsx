import type { Player, Match } from '../../types';
import { computeHeadToHead } from '../../utils/stats';
import { PlayerChip } from '../ui/PlayerChip';

interface HeadToHeadMatrixProps {
  players: Player[];
  matches: Match[];
}

export function HeadToHeadMatrix({ players, matches }: HeadToHeadMatrixProps) {
  const activePlayers = players.filter(p => p.active);

  return (
    <div className="overflow-x-auto">
      <table className="text-xs w-full">
        <thead>
          <tr>
            <th className="w-20" />
            {activePlayers.map(p => (
              <th key={p.id} className="p-1 text-center">
                <PlayerChip player={p} size="sm" showName={false} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {activePlayers.map(row => (
            <tr key={row.id}>
              <td className="py-1 pr-2">
                <PlayerChip player={row} size="sm" />
              </td>
              {activePlayers.map(col => {
                if (row.id === col.id) {
                  return <td key={col.id} className="text-center text-slate-600">–</td>;
                }
                const h2h = computeHeadToHead(row.id, col.id, matches);
                const color = h2h.total === 0 ? 'text-slate-500' :
                  h2h.wins > h2h.losses ? 'text-green-400' :
                    h2h.wins < h2h.losses ? 'text-red-400' : 'text-slate-300';
                return (
                  <td key={col.id} className={`text-center font-mono ${color}`}>
                    {h2h.total === 0 ? '–' : `${h2h.wins}/${h2h.losses}`}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-slate-500 mt-2">Formato: W/L. Filas vs columnas (como rivales).</p>
    </div>
  );
}
