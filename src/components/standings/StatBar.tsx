interface StatBarProps {
  value: number;
  color?: string;
}

export function StatBar({ value, color = 'bg-green-500' }: StatBarProps) {
  return (
    <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden w-20">
      <div
        className={`h-full ${color} rounded-full transition-all`}
        style={{ width: `${Math.round(value * 100)}%` }}
      />
    </div>
  );
}
