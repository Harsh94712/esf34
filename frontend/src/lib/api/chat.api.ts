// ─── Chat API — Firestore ─────────────────────────────────────────────────────
// All chat persistence goes through Firestore directly from the client.
// Designed so the same operations can later be proxied through FastAPI.

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { firestore } from '@/lib/firebase';
import type { ChatSession, ChatMessage } from '@/types';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toIso = (ts: unknown): string => {
  if (ts instanceof Timestamp) return ts.toDate().toISOString();
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
};

// ─── Sessions ─────────────────────────────────────────────────────────────────

export const createSessionApi = async (userId: string, title: string): Promise<ChatSession> => {
  if (!firestore) {
    throw new Error('Firestore not initialized');
  }
  const ref = await addDoc(collection(firestore, 'chatSessions'), {
    userId,
    title,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  const now = new Date().toISOString();
  return { id: ref.id, userId, title, language: 'en', createdAt: now, updatedAt: now };
};

export const getSessionsApi = async (userId: string): Promise<ChatSession[]> => {
  if (!firestore) return [];
  const q = query(
    collection(firestore, 'chatSessions'),
    where('userId', '==', userId),
    orderBy('updatedAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      userId: data.userId as string,
      title: data.title as string,
      language: 'en',
      createdAt: toIso(data.createdAt),
      updatedAt: toIso(data.updatedAt),
    } satisfies ChatSession;
  });
};

export const renameSessionApi = async (sessionId: string, title: string): Promise<void> => {
  if (!firestore) return;
  await updateDoc(doc(firestore, 'chatSessions', sessionId), {
    title,
    updatedAt: serverTimestamp(),
  });
};

export const deleteSessionApi = async (sessionId: string): Promise<void> => {
  if (!firestore) return;
  // Delete all messages in the session first
  const q = query(collection(firestore, 'messages'), where('sessionId', '==', sessionId));
  const snap = await getDocs(q);
  const batch = writeBatch(firestore);
  snap.docs.forEach((d) => batch.delete(d.ref));
  batch.delete(doc(firestore, 'chatSessions', sessionId));
  await batch.commit();
};

// ─── Messages ─────────────────────────────────────────────────────────────────

export const getMessagesApi = async (sessionId: string): Promise<ChatMessage[]> => {
  if (!firestore) return [];
  const q = query(
    collection(firestore, 'messages'),
    where('sessionId', '==', sessionId),
    orderBy('timestamp', 'asc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      sessionId: data.sessionId as string,
      role: data.sender as ChatMessage['role'],
      content: data.content as string,
      detectedLanguage: 'en',
      isCrisisFlagged: false,
      createdAt: toIso(data.timestamp),
    } satisfies ChatMessage;
  });
};

export const addMessageApi = async (
  sessionId: string,
  sender: ChatMessage['role'],
  content: string,
): Promise<ChatMessage> => {
  if (!firestore) {
    throw new Error('Firestore not initialized');
  }
  const ref = await addDoc(collection(firestore, 'messages'), {
    sessionId,
    sender,
    content,
    timestamp: serverTimestamp(),
  });
  // Bump session updatedAt
  await updateDoc(doc(firestore, 'chatSessions', sessionId), {
    updatedAt: serverTimestamp(),
  });
  const now = new Date().toISOString();
  return {
    id: ref.id,
    sessionId,
    role: sender,
    content,
    detectedLanguage: 'en',
    isCrisisFlagged: false,
    createdAt: now,
  };
};
