import { NavLink } from 'react-router-dom';

const tabs = [
  { to: '/', label: 'Inicio', icon: '🏠' },
  { to: '/sessions', label: 'Sesiones', icon: '🎾' },
  { to: '/standings', label: 'Ranking', icon: '🏆' },
  { to: '/stats', label: 'Stats', icon: '📊' },
  { to: '/admin', label: 'Admin', icon: '⚙️' },
];

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 inset-x-0 bg-slate-800 border-t border-slate-700 z-50"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="flex">
        {tabs.map(tab => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === '/'}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center py-2 gap-0.5 text-xs transition-colors ${
                isActive ? 'text-green-400' : 'text-slate-400'
              }`
            }
          >
            <span className="text-xl leading-none">{tab.icon}</span>
            <span>{tab.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
