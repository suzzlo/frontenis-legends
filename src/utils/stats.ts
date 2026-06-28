import type { Match, Player, PlayerStats } from '../types';

export function isValidScore(a: number, b: number, target: number): boolean {
  const max = Math.max(a, b);
  const min = Math.min(a, b);
  if (max < target) return false;
  if (max === target) return true;
  return max - min === 2;
}

export function deriveWinner(scoreA: number, scoreB: number): 'A' | 'B' | null {
  if (scoreA > scoreB) return 'A';
  if (scoreB > scoreA) return 'B';
  return null;
}

export function computePlayerStats(playerId: string, matches: Match[]): PlayerStats {
  let wins = 0, losses = 0, pointsScored = 0, pointsConceded = 0;

  for (const m of matches) {
    const onA = m.teamA.includes(playerId);
    const onB = m.teamB.includes(playerId);
    if (!onA && !onB) continue;

    if (onA) {
      pointsScored += m.scoreA;
      pointsConceded += m.scoreB;
      if (m.winner === 'A') wins++;
      else if (m.winner === 'B') losses++;
    } else {
      pointsScored += m.scoreB;
      pointsConceded += m.scoreA;
      if (m.winner === 'B') wins++;
      else if (m.winner === 'A') losses++;
    }
  }

  const matchesPlayed = wins + losses;
  return {
    playerId,
    matchesPlayed,
    wins,
    losses,
    pointsScored,
    pointsConceded,
    pointDiff: pointsScored - pointsConceded,
    winRate: matchesPlayed > 0 ? wins / matchesPlayed : 0,
  };
}

export function computeStandings(matches: Match[], players: Player[]): PlayerStats[] {
  const completedMatches = matches.filter(m => m.winner !== null);
  return players
    .filter(p => p.active)
    .map(p => computePlayerStats(p.id, completedMatches))
    .sort((a, b) => {
      if (b.wins !== a.wins) return b.wins - a.wins;
      if (b.winRate !== a.winRate) return b.winRate - a.winRate;
      return b.pointDiff - a.pointDiff;
    });
}

export interface HeadToHead {
  wins: number;
  losses: number;
  total: number;
}

export function computeHeadToHead(
  playerA: string,
  playerB: string,
  matches: Match[],
): HeadToHead {
  let wins = 0, losses = 0;
  for (const m of matches) {
    const aOnA = m.teamA.includes(playerA) && m.teamB.includes(playerB);
    const aOnB = m.teamB.includes(playerA) && m.teamA.includes(playerB);
    if (!aOnA && !aOnB) continue;

    if (aOnA) {
      if (m.winner === 'A') wins++;
      else if (m.winner === 'B') losses++;
    } else {
      if (m.winner === 'B') wins++;
      else if (m.winner === 'A') losses++;
    }
  }
  return { wins, losses, total: wins + losses };
}
