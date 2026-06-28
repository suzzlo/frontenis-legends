import type { Player, Championship, Session, Match } from '../types';

export interface AppState {
  players: Player[];
  championships: Championship[];
  sessions: Session[];
  matches: Match[];
  loading: boolean;
  error: string | null;
}
