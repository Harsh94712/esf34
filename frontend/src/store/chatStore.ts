// ─── Chat Store ───────────────────────────────────────────────────────────────
// Manages chat sessions and messages. Firestore is the source of truth;
// this store is a client-side cache that mirrors it.

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { ChatSession, ChatMessage } from '@/types';
import {
  createSessionApi,
  getSessionsApi,
  getMessagesApi,
  addMessageApi,
  renameSessionApi,
  deleteSessionApi,
} from '@/lib/api/chat.api';

interface ChatState {
  sessions: ChatSession[];
  activeSessionId: string | null;
  messages: ChatMessage[];
  isLoadingSessions: boolean;
  isLoadingMessages: boolean;
  isSending: boolean;
  isTyping: boolean; // assistant typing indicator

  loadSessions: (userId: string) => Promise<void>;
  selectSession: (sessionId: string) => Promise<void>;
  createSession: (userId: string) => Promise<ChatSession>;
  sendMessage: (content: string, userId: string) => Promise<void>;
  renameSession: (sessionId: string, title: string) => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  clearActive: () => void;
}

export const useChatStore = create<ChatState>()(
  devtools(
    (set, get) => ({
      sessions: [],
      activeSessionId: null,
      messages: [],
      isLoadingSessions: false,
      isLoadingMessages: false,
      isSending: false,
      isTyping: false,

      loadSessions: async (userId) => {
        set({ isLoadingSessions: true }, false, 'loadSessions/start');
        try {
          const sessions = await getSessionsApi(userId);
          set({ sessions, isLoadingSessions: false }, false, 'loadSessions/done');
        } catch {
          set({ isLoadingSessions: false }, false, 'loadSessions/error');
        }
      },

      selectSession: async (sessionId) => {
        set({ activeSessionId: sessionId, isLoadingMessages: true }, false, 'selectSession');
        try {
          const messages = await getMessagesApi(sessionId);
          set({ messages, isLoadingMessages: false }, false, 'selectSession/done');
        } catch {
          set({ isLoadingMessages: false }, false, 'selectSession/error');
        }
      },

      createSession: async (userId) => {
        const session = await createSessionApi(userId, 'New Chat');
        set(
          (s) => ({ sessions: [session, ...s.sessions] }),
          false,
          'createSession',
        );
        return session;
      },

      sendMessage: async (content, userId) => {
        const { activeSessionId, createSession } = get();

        set({ isSending: true }, false, 'sendMessage/start');

        let sessionId = activeSessionId;

        // Auto-create session if none active
        if (!sessionId) {
          const session = await createSession(userId);
          sessionId = session.id;
          set({ activeSessionId: sessionId }, false, 'sendMessage/newSession');
        }

        // Optimistic user message
        const userMsg = await addMessageApi(sessionId, 'user', content);
        set(
          (s) => ({ messages: [...s.messages, userMsg] }),
          false,
          'sendMessage/userMsg',
        );

        // Auto-title: use first message as session title (truncated)
        const { sessions } = get();
        const session = sessions.find((s) => s.id === sessionId);
        if (session?.title === 'New Chat') {
          const title = content.slice(0, 40) + (content.length > 40 ? '…' : '');
          await renameSessionApi(sessionId, title);
          set(
            (s) => ({
              sessions: s.sessions.map((sess) =>
                sess.id === sessionId ? { ...sess, title } : sess,
              ),
            }),
            false,
            'sendMessage/autoTitle',
          );
        }

        set({ isSending: false, isTyping: true }, false, 'sendMessage/typing');

        // ── Placeholder assistant response ────────────────────────────────────
        // Phase 6 will replace this with a real FastAPI / Gemini call.
        await new Promise((r) => setTimeout(r, 1200));

        const assistantMsg = await addMessageApi(
          sessionId,
          'assistant',
          "I'm here to listen and support you. This AI response will be powered by Gemini in Phase 6. 🧠",
        );
        set(
          (s) => ({ messages: [...s.messages, assistantMsg], isTyping: false }),
          false,
          'sendMessage/assistantMsg',
        );
      },

      renameSession: async (sessionId, title) => {
        await renameSessionApi(sessionId, title);
        set(
          (s) => ({
            sessions: s.sessions.map((sess) =>
              sess.id === sessionId ? { ...sess, title } : sess,
            ),
          }),
          false,
          'renameSession',
        );
      },

      deleteSession: async (sessionId) => {
        await deleteSessionApi(sessionId);
        set(
          (s) => ({
            sessions: s.sessions.filter((sess) => sess.id !== sessionId),
            activeSessionId: s.activeSessionId === sessionId ? null : s.activeSessionId,
            messages: s.activeSessionId === sessionId ? [] : s.messages,
          }),
          false,
          'deleteSession',
        );
      },

      clearActive: () =>
        set({ activeSessionId: null, messages: [] }, false, 'clearActive'),
    }),
    { name: 'MindBridge:Chat' },
  ),
);
