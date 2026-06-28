export interface Player {
  id: string;
  name: string;
  nickname?: string;
  avatarColor: string;
  active: boolean;
}

export interface Championship {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  targetPoints: number;
  isActive: boolean;
}

export interface Session {
  id: string;
  championshipId: string;
  date: string;
  notes?: string;
}

export interface Match {
  id: string;
  sessionId: string;
  championshipId: string;
  order: number;
  teamA: string[];
  teamB: string[];
  scoreA: number;
  scoreB: number;
  winner: 'A' | 'B' | null;
}

export interface PlayerStats {
  playerId: string;
  matchesPlayed: number;
  wins: number;
  losses: number;
  pointsScored: number;
  pointsConceded: number;
  pointDiff: number;
  winRate: number;
}
