import {
  collection, doc, getDocs, addDoc, updateDoc, writeBatch, Timestamp,
} from 'firebase/firestore';
import { db } from './config';
import type { Championship } from '../types';

const col = () => collection(db, 'championships');

export async function fetchChampionships(): Promise<Championship[]> {
  const snap = await getDocs(col());
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Championship));
}

export async function createChampionship(data: Omit<Championship, 'id'>): Promise<Championship> {
  const ref = await addDoc(col(), { ...data, createdAt: Timestamp.now() });
  return { id: ref.id, ...data };
}

export async function updateChampionship(id: string, data: Partial<Omit<Championship, 'id'>>): Promise<void> {
  await updateDoc(doc(db, 'championships', id), data);
}

export async function setActiveChampionship(activeId: string, allIds: string[]): Promise<void> {
  const batch = writeBatch(db);
  for (const id of allIds) {
    batch.update(doc(db, 'championships', id), { isActive: id === activeId });
  }
  await batch.commit();
}
