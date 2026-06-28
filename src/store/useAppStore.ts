import { useState, useEffect, useCallback } from 'react';
import type { Player, Championship, Session, Match } from '../types';
import * as playersApi from '../firebase/players';
import * as championshipsApi from '../firebase/championships';
import * as sessionsApi from '../firebase/sessions';
import * as matchesApi from '../firebase/matches';
import { subscribeMatches } from '../firebase/matches';

interface AppState {
  players: Player[];
  championships: Championship[];
  sessions: Session[];
  matches: Match[];
  loading: boolean;
  error: string | null;
}

interface AppActions {
  // Players
  addPlayer: (data: Omit<Player, 'id'>) => Promise<void>;
  updatePlayer: (id: string, data: Partial<Omit<Player, 'id'>>) => Promise<void>;
  removePlayer: (id: string) => Promise<void>;
  // Championships
  addChampionship: (data: Omit<Championship, 'id'>) => Promise<void>;
  updateChampionship: (id: string, data: Partial<Omit<Championship, 'id'>>) => Promise<void>;
  activateChampionship: (id: string) => Promise<void>;
  // Sessions
  addSession: (data: Omit<Session, 'id'>) => Promise<Session>;
  removeSession: (id: string) => Promise<void>;
  // Matches
  addMatchesBatch: (matches: Omit<Match, 'id'>[]) => Promise<void>;
  updateMatch: (id: string, data: Partial<Omit<Match, 'id'>>) => Promise<void>;
  removeMatch: (id: string) => Promise<void>;
  // Misc
  refetchAll: () => Promise<void>;
}

export function useAppStore(): AppState & AppActions {
  const [players, setPlayers] = useState<Player[]>([]);
  const [championships, setChampionships] = useState<Championship[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeChampionship = championships.find(c => c.isActive);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const [p, c, s] = await Promise.all([
        playersApi.fetchPlayers(),
        championshipsApi.fetchChampionships(),
        sessionsApi.fetchSessions(),
      ]);
      setPlayers(p);
      setChampionships(c);
      setSessions(s);
      setError(null);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    if (!activeChampionship) return;
    const unsub = subscribeMatches(activeChampionship.id, m => setMatches(m));
    return unsub;
  }, [activeChampionship?.id]);

  // Also load matches for non-active championships when needed
  useEffect(() => {
    const otherIds = championships.filter(c => !c.isActive).map(c => c.id);
    if (otherIds.length === 0) return;
    Promise.all(otherIds.map(id => matchesApi.fetchMatches(id))).then(results => {
      const all = results.flat();
      setMatches(prev => {
        const activeIds = new Set(prev.filter(m => m.championshipId === activeChampionship?.id).map(m => m.id));
        const merged = [...prev.filter(m => activeIds.has(m.id)), ...all];
        const seen = new Set<string>();
        return merged.filter(m => { if (seen.has(m.id)) return false; seen.add(m.id); return true; });
      });
    });
  }, [championships.length]);

  return {
    players, championships, sessions, matches, loading, error,

    addPlayer: async (data) => {
      const p = await playersApi.createPlayer(data);
      setPlayers(prev => [...prev, p]);
    },
    updatePlayer: async (id, data) => {
      await playersApi.updatePlayer(id, data);
      setPlayers(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
    },
    removePlayer: async (id) => {
      await playersApi.deletePlayer(id);
      setPlayers(prev => prev.filter(p => p.id !== id));
    },

    addChampionship: async (data) => {
      const c = await championshipsApi.createChampionship(data);
      setChampionships(prev => [...prev, c]);
    },
    updateChampionship: async (id, data) => {
      await championshipsApi.updateChampionship(id, data);
      setChampionships(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
    },
    activateChampionship: async (id) => {
      const allIds = championships.map(c => c.id);
      await championshipsApi.setActiveChampionship(id, allIds);
      setChampionships(prev => prev.map(c => ({ ...c, isActive: c.id === id })));
    },

    addSession: async (data) => {
      const s = await sessionsApi.createSession(data);
      setSessions(prev => [s, ...prev]);
      return s;
    },
    removeSession: async (id) => {
      await matchesApi.deleteMatchesBySession(id);
      await sessionsApi.deleteSession(id);
      setSessions(prev => prev.filter(s => s.id !== id));
      setMatches(prev => prev.filter(m => m.sessionId !== id));
    },

    addMatchesBatch: async (newMatches) => {
      await matchesApi.createMatchesBatch(newMatches);
      // matches will be updated via onSnapshot for active championship
    },
    updateMatch: async (id, data) => {
      await matchesApi.updateMatch(id, data);
      setMatches(prev => prev.map(m => m.id === id ? { ...m, ...data } : m));
    },
    removeMatch: async (id) => {
      await matchesApi.deleteMatch(id);
      setMatches(prev => prev.filter(m => m.id !== id));
    },

    refetchAll: fetchAll,
  };
}
