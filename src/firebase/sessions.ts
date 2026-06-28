import {
  collection, doc, getDocs, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, Timestamp,
} from 'firebase/firestore';
import { db } from './config';
import type { Session } from '../types';

const col = () => collection(db, 'sessions');

export async function fetchSessions(championshipId?: string): Promise<Session[]> {
  const q = championshipId
    ? query(col(), where('championshipId', '==', championshipId), orderBy('date', 'desc'))
    : query(col(), orderBy('date', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Session));
}

export async function createSession(data: Omit<Session, 'id'>): Promise<Session> {
  const ref = await addDoc(col(), { ...data, createdAt: Timestamp.now() });
  return { id: ref.id, ...data };
}

export async function updateSession(id: string, data: Partial<Omit<Session, 'id'>>): Promise<void> {
  await updateDoc(doc(db, 'sessions', id), data);
}

export async function deleteSession(id: string): Promise<void> {
  await deleteDoc(doc(db, 'sessions', id));
}
