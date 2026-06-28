interface ScoreBadgeProps {
  scoreA: number;
  scoreB: number;
  winner: 'A' | 'B' | null;
}

export function ScoreBadge({ scoreA, scoreB, winner }: ScoreBadgeProps) {
  return (
    <div className="flex items-center gap-1 font-mono font-bold">
      <span className={winner === 'A' ? 'text-sky-400' : 'text-slate-400'}>
        {scoreA}
      </span>
      <span className="text-slate-600">–</span>
      <span className={winner === 'B' ? 'text-red-400' : 'text-slate-400'}>
        {scoreB}
      </span>
    </div>
  );
}
