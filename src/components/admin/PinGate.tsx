import { useState } from 'react';

const PIN_KEY = 'frontenis-admin-pin';
const DEFAULT_PIN = '1234';

interface PinGateProps {
  children: React.ReactNode;
}

export function PinGate({ children }: PinGateProps) {
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem('frontenis-admin-ok') === 'true');
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  const storedPin = localStorage.getItem(PIN_KEY) || DEFAULT_PIN;

  const attempt = () => {
    if (input === storedPin) {
      sessionStorage.setItem('frontenis-admin-ok', 'true');
      setUnlocked(true);
    } else {
      setError(true);
      setInput('');
      setTimeout(() => setError(false), 1500);
    }
  };

  if (unlocked) return <>{children}</>;

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 gap-6">
      <span className="text-5xl">🔒</span>
      <h2 className="text-lg font-bold text-white">Zona Admin</h2>
      <p className="text-sm text-slate-400">Introduce el PIN para continuar</p>
      <input
        type="password"
        inputMode="numeric"
        maxLength={4}
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && attempt()}
        placeholder="••••"
        className={`text-center text-2xl tracking-[0.5em] w-40 bg-slate-800 border-2 rounded-xl py-3 outline-none
          ${error ? 'border-red-500 text-red-400' : 'border-slate-600 text-white focus:border-green-500'}`}
        autoFocus
      />
      {error && <p className="text-sm text-red-400">PIN incorrecto</p>}
      <button
        onClick={attempt}
        className="bg-green-600 text-white font-bold px-8 py-3 rounded-xl"
      >
        Entrar
      </button>
      <p className="text-xs text-slate-500">PIN por defecto: {DEFAULT_PIN}</p>
    </div>
  );
}
