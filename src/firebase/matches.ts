import {
  collection, doc, getDocs, addDoc, updateDoc, deleteDoc,
  query, where, onSnapshot, writeBatch, Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './config';
import type { Match } from '../types';

const col = () => collection(db, 'matches');

export async function fetchMatches(championshipId?: string): Promise<Match[]> {
  const q = championshipId
    ? query(col(), where('championshipId', '==', championshipId))
    : col();
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Match));
}

export function subscribeMatches(
  championshipId: string,
  callback: (matches: Match[]) => void,
): Unsubscribe {
  const q = query(col(), where('championshipId', '==', championshipId));
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as Match)));
  });
}

export async function createMatch(data: Omit<Match, 'id'>): Promise<Match> {
  const ref = await addDoc(col(), { ...data, createdAt: Timestamp.now() });
  return { id: ref.id, ...data };
}

export async function createMatchesBatch(matches: Omit<Match, 'id'>[]): Promise<void> {
  const batch = writeBatch(db);
  for (const m of matches) {
    const ref = doc(col());
    batch.set(ref, { ...m, createdAt: Timestamp.now() });
  }
  await batch.commit();
}

export async function updateMatch(id: string, data: Partial<Omit<Match, 'id'>>): Promise<void> {
  await updateDoc(doc(db, 'matches', id), data);
}

export async function deleteMatch(id: string): Promise<void> {
  await deleteDoc(doc(db, 'matches', id));
}

export async function deleteMatchesBySession(sessionId: string): Promise<void> {
  const snap = await getDocs(query(col(), where('sessionId', '==', sessionId)));
  const batch = writeBatch(db);
  snap.docs.forEach(d => batch.delete(d.ref));
  await batch.commit();
}
