import { isValidScore } from '../../utils/stats';

interface ScoreInputProps {
  scoreA: number | '';
  scoreB: number | '';
  target: number;
  onChangeA: (v: number | '') => void;
  onChangeB: (v: number | '') => void;
}

export function ScoreInput({ scoreA, scoreB, target, onChangeA, onChangeB }: ScoreInputProps) {
  const valid = scoreA !== '' && scoreB !== '' && isValidScore(Number(scoreA), Number(scoreB), target);
  const attempted = scoreA !== '' && scoreB !== '';

  const inputClass = `w-20 h-16 text-3xl font-bold text-center rounded-xl border-2 bg-slate-700 text-white outline-none
    focus:ring-2 focus:ring-green-500 transition-colors`;
  const borderA = valid ? 'border-sky-500' : attempted ? 'border-slate-600' : 'border-slate-600';
  const borderB = valid ? 'border-red-500' : attempted ? 'border-slate-600' : 'border-slate-600';

  const parse = (val: string): number | '' => {
    if (val === '') return '';
    const n = parseInt(val, 10);
    return isNaN(n) ? '' : Math.max(0, n);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-center gap-4">
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs text-sky-400 font-semibold">Equipo A</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={scoreA}
            onChange={e => onChangeA(parse(e.target.value))}
            className={`${inputClass} ${borderA}`}
            placeholder="–"
          />
        </div>
        <span className="text-3xl text-slate-500 font-bold mt-5">–</span>
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs text-red-400 font-semibold">Equipo B</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={scoreB}
            onChange={e => onChangeB(parse(e.target.value))}
            className={`${inputClass} ${borderB}`}
            placeholder="–"
          />
        </div>
      </div>
      <p className="text-center text-xs text-slate-400">
        Primer equipo en llegar a <span className="text-white font-semibold">{target}</span> puntos gana (ventaja de 2)
      </p>
      {attempted && !valid && (
        <p className="text-center text-xs text-amber-400">Resultado no válido</p>
      )}
      {valid && (
        <p className="text-center text-xs text-green-400 font-semibold">
          ✓ Gana Equipo {Number(scoreA) > Number(scoreB) ? 'A' : 'B'}
        </p>
      )}
    </div>
  );
}
