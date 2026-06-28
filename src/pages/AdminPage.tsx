import { useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { PinGate } from '../components/admin/PinGate';
import { Card } from '../components/ui/Card';
import { PlayerChip } from '../components/ui/PlayerChip';
import { EmptyState } from '../components/ui/EmptyState';
import type { AppState } from '../store/types';
import type { Player, Championship } from '../types';

const AVATAR_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
];

interface AdminPageProps {
  store: AppState;
  addPlayer: (data: Omit<Player, 'id'>) => Promise<void>;
  updatePlayer: (id: string, data: Partial<Omit<Player, 'id'>>) => Promise<void>;
  removePlayer: (id: string) => Promise<void>;
  addChampionship: (data: Omit<Championship, 'id'>) => Promise<void>;
  updateChampionship: (id: string, data: Partial<Omit<Championship, 'id'>>) => Promise<void>;
  activateChampionship: (id: string) => Promise<void>;
}

type Tab = 'players' | 'championships';

export function AdminPage({ store, addPlayer, updatePlayer, removePlayer, addChampionship, updateChampionship, activateChampionship }: AdminPageProps) {
  const [tab, setTab] = useState<Tab>('players');

  return (
    <AppShell title="Administración">
      <PinGate>
        <div className="space-y-4">
          <div className="flex gap-1 bg-slate-800 rounded-xl p-1">
            {(['players', 'championships'] as Tab[]).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  tab === t ? 'bg-green-600 text-white' : 'text-slate-400'
                }`}
              >
                {t === 'players' ? 'Jugadores' : 'Campeonatos'}
              </button>
            ))}
          </div>

          {tab === 'players' && (
            <PlayersAdmin
              players={store.players}
              addPlayer={addPlayer}
              updatePlayer={updatePlayer}
              removePlayer={removePlayer}
            />
          )}
          {tab === 'championships' && (
            <ChampionshipsAdmin
              championships={store.championships}
              addChampionship={addChampionship}
              updateChampionship={updateChampionship}
              activateChampionship={activateChampionship}
            />
          )}
        </div>
      </PinGate>
    </AppShell>
  );
}

function PlayersAdmin({ players, addPlayer, updatePlayer }: {
  players: Player[];
  addPlayer: AdminPageProps['addPlayer'];
  updatePlayer: AdminPageProps['updatePlayer'];
  removePlayer: AdminPageProps['removePlayer'];
}) {
  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [color, setColor] = useState(AVATAR_COLORS[0]);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const reset = () => { setName(''); setNickname(''); setColor(AVATAR_COLORS[0]); setEditId(null); };

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      if (editId) {
        await updatePlayer(editId, { name: name.trim(), nickname: nickname.trim() || undefined, avatarColor: color });
      } else {
        await addPlayer({ name: name.trim(), nickname: nickname.trim() || undefined, avatarColor: color, active: true });
      }
      reset();
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (p: Player) => {
    setEditId(p.id);
    setName(p.name);
    setNickname(p.nickname || '');
    setColor(p.avatarColor);
  };

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-sm font-semibold text-slate-300 mb-4">
          {editId ? 'Editar jugador' : 'Nuevo jugador'}
        </h3>
        <div className="space-y-3">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Nombre completo"
            className="w-full bg-slate-700 text-white rounded-xl px-4 py-3 border border-slate-600 focus:outline-none focus:border-green-500"
          />
          <input
            value={nickname}
            onChange={e => setNickname(e.target.value)}
            placeholder="Apodo (opcional)"
            className="w-full bg-slate-700 text-white rounded-xl px-4 py-3 border border-slate-600 focus:outline-none focus:border-green-500"
          />
          <div>
            <p className="text-xs text-slate-400 mb-2">Color del avatar</p>
            <div className="flex gap-2 flex-wrap">
              {AVATAR_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full border-2 transition-transform ${color === c ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            {editId && (
              <button onClick={reset} className="flex-1 bg-slate-700 text-slate-300 py-3 rounded-xl font-semibold">
                Cancelar
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={!name.trim() || saving}
              className="flex-1 bg-green-600 text-white font-bold py-3 rounded-xl disabled:opacity-40"
            >
              {saving ? 'Guardando...' : editId ? 'Guardar cambios' : 'Añadir jugador'}
            </button>
          </div>
        </div>
      </Card>

      {players.length === 0 ? (
        <EmptyState icon="👤" title="Sin jugadores" description="Añade los participantes" />
      ) : (
        <div className="space-y-2">
          {players.map(p => (
            <Card key={p.id}>
              <div className="flex items-center gap-3">
                <PlayerChip player={p} size="md" />
                <div className="flex-1" />
                <button
                  onClick={() => startEdit(p)}
                  className="text-xs text-slate-400 px-3 py-1.5 rounded-lg border border-slate-600"
                >
                  Editar
                </button>
                <button
                  onClick={async () => {
                    await updatePlayer(p.id, { active: !p.active });
                  }}
                  className={`text-xs px-3 py-1.5 rounded-lg border ${p.active ? 'text-amber-400 border-amber-700' : 'text-green-400 border-green-700'}`}
                >
                  {p.active ? 'Desactivar' : 'Activar'}
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function ChampionshipsAdmin({ championships, addChampionship, activateChampionship }: {
  championships: Championship[];
  addChampionship: AdminPageProps['addChampionship'];
  updateChampionship: AdminPageProps['updateChampionship'];
  activateChampionship: AdminPageProps['activateChampionship'];
}) {
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [target, setTarget] = useState<15 | 21>(15);
  const [saving, setSaving] = useState(false);

  const handleAdd = async () => {
    if (!name.trim() || !startDate || !endDate) return;
    setSaving(true);
    try {
      await addChampionship({ name: name.trim(), startDate, endDate, targetPoints: target, isActive: championships.length === 0 });
      setName(''); setStartDate(''); setEndDate('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-sm font-semibold text-slate-300 mb-4">Nuevo campeonato</h3>
        <div className="space-y-3">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Ej: Temporada 2025–2026"
            className="w-full bg-slate-700 text-white rounded-xl px-4 py-3 border border-slate-600 focus:outline-none focus:border-green-500"
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Inicio</label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full bg-slate-700 text-white rounded-xl px-3 py-2.5 border border-slate-600 focus:outline-none focus:border-green-500 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Fin</label>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="w-full bg-slate-700 text-white rounded-xl px-3 py-2.5 border border-slate-600 focus:outline-none focus:border-green-500 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-2 block">Puntos por set</label>
            <div className="flex gap-2">
              {([15, 21] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTarget(t)}
                  className={`flex-1 py-2.5 rounded-xl font-bold transition-colors ${
                    target === t ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-400'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={handleAdd}
            disabled={!name.trim() || !startDate || !endDate || saving}
            className="w-full bg-green-600 text-white font-bold py-3 rounded-xl disabled:opacity-40"
          >
            {saving ? 'Guardando...' : 'Crear campeonato'}
          </button>
        </div>
      </Card>

      <div className="space-y-2">
        {championships.map(c => (
          <Card key={c.id}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-white text-sm">{c.name}</p>
                <p className="text-xs text-slate-400">{c.targetPoints} pts</p>
                {c.isActive && <span className="text-xs text-green-400">● Activo</span>}
              </div>
              {!c.isActive && (
                <button
                  onClick={() => activateChampionship(c.id)}
                  className="text-xs text-green-400 border border-green-700 px-3 py-1.5 rounded-lg shrink-0"
                >
                  Activar
                </button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
