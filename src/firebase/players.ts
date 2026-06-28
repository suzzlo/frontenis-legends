import {
  collection, doc, getDocs, addDoc, updateDoc, deleteDoc, Timestamp,
} from 'firebase/firestore';
import { db } from './config';
import type { Player } from '../types';

const col = () => collection(db, 'players');

export async function fetchPlayers(): Promise<Player[]> {
  const snap = await getDocs(col());
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Player));
}

export async function createPlayer(data: Omit<Player, 'id'>): Promise<Player> {
  const ref = await addDoc(col(), { ...data, createdAt: Timestamp.now() });
  return { id: ref.id, ...data };
}

export async function updatePlayer(id: string, data: Partial<Omit<Player, 'id'>>): Promise<void> {
  await updateDoc(doc(db, 'players', id), data);
}

export async function deletePlayer(id: string): Promise<void> {
  await deleteDoc(doc(db, 'players', id));
}
