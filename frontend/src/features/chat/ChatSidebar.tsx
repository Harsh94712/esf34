// ─── Chat Sidebar ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import { cn } from '@/utils/cn';
import { Spinner } from '@/components/ui';
import { useChatStore } from '@/store/chatStore';
import type { ChatSession } from '@/types';

interface Props {
  userId: string;
  onSelectSession: (id: string) => void;
}

export const ChatSidebar = ({ userId, onSelectSession }: Props) => {
  const { sessions, activeSessionId, isLoadingSessions, createSession, renameSession, deleteSession, clearActive } =
    useChatStore();
  const [search, setSearch] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = sessions.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase()),
  );

  const handleNew = async () => {
    const session = await createSession(userId);
    onSelectSession(session.id);
  };

  const startRename = (s: ChatSession) => {
    setRenamingId(s.id);
    setRenameValue(s.title);
  };

  const commitRename = async (id: string) => {
    if (renameValue.trim()) await renameSession(id, renameValue.trim());
    setRenamingId(null);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    await deleteSession(id);
    if (activeSessionId === id) clearActive();
    setDeletingId(null);
  };

  return (
    <aside className="hidden md:flex flex-col w-72 shrink-0 border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
            <span className="text-xs text-white">🧠</span>
          </div>
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">Chats</span>
        </div>
        <button
          onClick={handleNew}
          className={cn(
            'flex items-center gap-1 h-8 px-3 rounded-lg text-xs font-medium',
            'bg-primary-500 text-white hover:bg-primary-600 transition-colors',
          )}
          aria-label="New chat"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Chat
        </button>
      </div>

      {/* Search */}
      <div className="px-3 py-2.5 border-b border-slate-100 dark:border-slate-700/60">
        <div className="relative">
          <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations…"
            className={cn(
              'w-full pl-8 pr-3 py-1.5 text-xs rounded-lg',
              'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
              'placeholder:text-slate-400 outline-none',
              'focus:ring-2 focus:ring-primary-300 dark:focus:ring-primary-700',
            )}
          />
        </div>
      </div>

      {/* Session list */}
      <div className="flex-1 overflow-y-auto py-2 scrollbar-hide">
        {isLoadingSessions ? (
          <div className="flex justify-center py-8">
            <Spinner size="sm" className="text-primary-400" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <span className="text-3xl mb-2">💬</span>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              {search ? 'No matching conversations' : 'No conversations yet'}
            </p>
          </div>
        ) : (
          filtered.map((session) => (
            <SessionItem
              key={session.id}
              session={session}
              isActive={session.id === activeSessionId}
              isRenaming={renamingId === session.id}
              renameValue={renameValue}
              isDeleting={deletingId === session.id}
              onSelect={() => onSelectSession(session.id)}
              onStartRename={() => startRename(session)}
              onRenameChange={setRenameValue}
              onCommitRename={() => commitRename(session.id)}
              onDelete={() => handleDelete(session.id)}
            />
          ))
        )}
      </div>
    </aside>
  );
};

// ─── Session Item ─────────────────────────────────────────────────────────────

interface SessionItemProps {
  session: ChatSession;
  isActive: boolean;
  isRenaming: boolean;
  renameValue: string;
  isDeleting: boolean;
  onSelect: () => void;
  onStartRename: () => void;
  onRenameChange: (v: string) => void;
  onCommitRename: () => void;
  onDelete: () => void;
}

const SessionItem = ({
  session,
  isActive,
  isRenaming,
  renameValue,
  isDeleting,
  onSelect,
  onStartRename,
  onRenameChange,
  onCommitRename,
  onDelete,
}: SessionItemProps) => (
  <div
    className={cn(
      'group relative flex items-center gap-2 mx-2 px-3 py-2.5 rounded-xl cursor-pointer',
      'transition-colors duration-150',
      isActive
        ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300',
    )}
    onClick={onSelect}
  >
    <svg className="h-3.5 w-3.5 shrink-0 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>

    {isRenaming ? (
      <input
        autoFocus
        value={renameValue}
        onChange={(e) => onRenameChange(e.target.value)}
        onBlur={onCommitRename}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onCommitRename();
          if (e.key === 'Escape') onRenameChange(session.title);
        }}
        onClick={(e) => e.stopPropagation()}
        className="flex-1 min-w-0 text-xs bg-transparent outline-none border-b border-primary-400"
      />
    ) : (
      <span className="flex-1 min-w-0 text-xs truncate">{session.title}</span>
    )}

    {/* Action buttons — visible on hover */}
    {!isRenaming && (
      <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
        <button
          onClick={(e) => { e.stopPropagation(); onStartRename(); }}
          className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          aria-label="Rename"
        >
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          disabled={isDeleting}
          className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-500 transition-colors"
          aria-label="Delete"
        >
          {isDeleting ? (
            <Spinner size="sm" className="h-3 w-3" />
          ) : (
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          )}
        </button>
      </div>
    )}
  </div>
);
