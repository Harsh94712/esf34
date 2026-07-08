// ─── Mood & Journal API — Firestore ──────────────────────────────────────────

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
  limit,
} from 'firebase/firestore';
import { firestore } from '@/lib/firebase';
import type { MoodLog, JournalEntry } from '@/types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toIso = (ts: unknown): string => {
  if (ts instanceof Timestamp) return ts.toDate().toISOString();
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
};

/** Returns today's date as YYYY-MM-DD in local time */
export const todayDate = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// ─── Mood Logs ────────────────────────────────────────────────────────────────

export const logMoodApi = async (
  userId: string,
  mood: MoodLog['mood'],
  moodScore: number,
  note: string,
): Promise<MoodLog> => {
  if (!firestore) {
    throw new Error('Firestore not initialized');
  }
  const date = todayDate();
  const ref = await addDoc(collection(firestore, 'moodLogs'), {
    userId,
    mood,
    moodScore,
    note,
    date,
    timestamp: serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  const now = new Date().toISOString();
  return {
    id: ref.id,
    userId,
    mood,
    moodScore,
    note,
    date,
    timestamp: now,
  };
};

export const getMoodLogsApi = async (userId: string): Promise<MoodLog[]> => {
  if (!firestore) return [];
  const q = query(
    collection(firestore, 'moodLogs'),
    where('userId', '==', userId),
    orderBy('timestamp', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      userId: data.userId as string,
      mood: data.mood as MoodLog['mood'],
      moodScore: data.moodScore as number,
      note: (data.note as string) ?? '',
      date: data.date as string,
      timestamp: toIso(data.timestamp),
    };
  });
};

export const getTodayMoodApi = async (userId: string): Promise<MoodLog | null> => {
  if (!firestore) return null;
  const q = query(
    collection(firestore, 'moodLogs'),
    where('userId', '==', userId),
    where('date', '==', todayDate()),
    limit(1),
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0]!;
  const data = d.data();
  return {
    id: d.id,
    userId: data.userId as string,
    mood: data.mood as MoodLog['mood'],
    moodScore: data.moodScore as number,
    note: (data.note as string) ?? '',
    date: data.date as string,
    timestamp: toIso(data.timestamp),
  };
};

export const updateMoodApi = async (
  logId: string,
  mood: MoodLog['mood'],
  moodScore: number,
  note: string,
): Promise<void> => {
  if (!firestore) throw new Error('Firestore not initialized');
  await updateDoc(doc(firestore, 'moodLogs', logId), {
    mood,
    moodScore,
    note,
    timestamp: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

// ─── Journal Entries ──────────────────────────────────────────────────────────

export const addJournalEntryApi = async (
  userId: string,
  title: string,
  content: string,
): Promise<JournalEntry> => {
  if (!firestore) {
    throw new Error('Firestore not initialized');
  }
  const ref = await addDoc(collection(firestore, 'journalEntries'), {
    userId,
    title,
    content,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  const now = new Date().toISOString();
  return { id: ref.id, userId, title, content, createdAt: now, updatedAt: now };
};

export const getJournalEntriesApi = async (userId: string): Promise<JournalEntry[]> => {
  if (!firestore) return [];
  const q = query(
    collection(firestore, 'journalEntries'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      userId: data.userId as string,
      title: data.title as string,
      content: data.content as string,
      createdAt: toIso(data.createdAt),
      updatedAt: toIso(data.updatedAt),
    };
  });
};

export const updateJournalEntryApi = async (
  entryId: string,
  title: string,
  content: string,
): Promise<void> => {
  if (!firestore) return;
  await updateDoc(doc(firestore, 'journalEntries', entryId), {
    title,
    content,
    updatedAt: serverTimestamp(),
  });
};

export const deleteJournalEntryApi = async (entryId: string): Promise<void> => {
  if (!firestore) return;
  await deleteDoc(doc(firestore, 'journalEntries', entryId));
};
