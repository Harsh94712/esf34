// ─── Chat Page ────────────────────────────────────────────────────────────────
// Phase 5: Full chat UI with Firestore persistence.
// AI responses are placeholder — Phase 6 will wire FastAPI / Gemini.

import { useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { ChatSidebar } from './ChatSidebar';
import { ChatMessages } from './ChatMessages';
import { ChatInput } from './ChatInput';
import { cn } from '@/utils/cn';

export const ChatPage = () => {
  const { sessionId } = useParams<{ sessionId?: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { sessions, activeSessionId, loadSessions, selectSession, clearActive } = useChatStore();

  const userId = user?.id ?? '';

  // Load sessions on mount
  useEffect(() => {
    if (userId) void loadSessions(userId);
  }, [userId, loadSessions]);

  // Sync URL param → active session
  useEffect(() => {
    if (sessionId && sessionId !== activeSessionId) {
      void selectSession(sessionId);
    } else if (!sessionId && activeSessionId) {
      clearActive();
    }
  }, [sessionId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelectSession = useCallback(
    (id: string) => {
      navigate(`/chat/${id}`);
      void selectSession(id);
    },
    [navigate, selectSession],
  );

  // Active session title for header
  const activeSession = sessions.find((s) => s.id === activeSessionId);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] -m-4 sm:-m-6 overflow-hidden">
      {/* Sidebar */}
      <ChatSidebar userId={userId} onSelectSession={handleSelectSession} />

      {/* Main chat area */}
      <main className="flex flex-1 flex-col min-w-0 bg-slate-50 dark:bg-slate-950">
        {/* Chat header */}
        <div
          className={cn(
            'flex items-center gap-3 px-5 py-3',
            'border-b border-slate-200 dark:border-slate-700',
            'bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm',
          )}
        >
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shrink-0">
            <span className="text-sm">🧠</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {activeSession?.title ?? 'MindBridge AI'}
            </p>
            <p className="text-xs text-emerald-500">Online · Ready to help</p>
          </div>
        </div>

        {/* Messages */}
        <ChatMessages />

        {/* Input */}
        <ChatInput userId={userId} />
      </main>
    </div>
  );
};
