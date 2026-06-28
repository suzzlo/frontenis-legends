import type { Player } from '../../types';

interface PlayerChipProps {
  player: Player;
  size?: 'sm' | 'md' | 'lg';
  showName?: boolean;
}

export function PlayerChip({ player, size = 'md', showName = true }: PlayerChipProps) {
  const initials = player.nickname
    ? player.nickname.slice(0, 2).toUpperCase()
    : player.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const sizeClasses = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  return (
    <div className="flex items-center gap-2">
      <div
        className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-bold text-white shrink-0`}
        style={{ backgroundColor: player.avatarColor }}
      >
        {initials}
      </div>
      {showName && (
        <span className="text-sm text-slate-200 truncate">
          {player.nickname || player.name}
        </span>
      )}
    </div>
  );
}
