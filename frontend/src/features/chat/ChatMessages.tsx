// ─── Chat Messages ────────────────────────────────────────────────────────────

import { useEffect, useRef } from 'react';
import { cn } from '@/utils/cn';
import { Spinner } from '@/components/ui';
import { useChatStore } from '@/store/chatStore';
import { formatRelativeTime } from '@/utils/formatters';

export const ChatMessages = () => {
  const { messages, isLoadingMessages, isTyping } = useChatStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  if (isLoadingMessages) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Spinner size="md" className="text-primary-400" />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-8 text-center animate-fade-in">
        <div className="mb-5 h-20 w-20 rounded-3xl bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900/40 dark:to-accent-900/40 flex items-center justify-center shadow-soft">
          <span className="text-4xl">🧠</span>
        </div>
        <h3 className="mb-2 text-lg font-semibold text-slate-800 dark:text-slate-100">
          How are you feeling today?
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
          Share what's on your mind. I'm here to listen and support your mental wellness journey.
        </p>
        <div className="mt-6 flex flex-wrap gap-2 justify-center">
          {['I feel anxious', 'I need motivation', 'I want to vent', 'Help me relax'].map((s) => (
            <SuggestionChip key={s} label={s} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
      {messages.map((msg) => (
        <MessageBubble key={msg.id} role={msg.role} content={msg.content} createdAt={msg.createdAt} />
      ))}
      {isTyping && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  );
};

// ─── Message Bubble ───────────────────────────────────────────────────────────

interface BubbleProps {
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

const MessageBubble = ({ role, content, createdAt }: BubbleProps) => {
  const isUser = role === 'user';
  return (
    <div className={cn('flex gap-3 animate-fade-in', isUser && 'flex-row-reverse')}>
      {/* Avatar */}
      <div
        className={cn(
          'h-8 w-8 shrink-0 rounded-full flex items-center justify-center text-sm',
          isUser
            ? 'bg-primary-500 text-white'
            : 'bg-gradient-to-br from-primary-400 to-accent-500 text-white',
        )}
      >
        {isUser ? '👤' : '🧠'}
      </div>

      {/* Bubble */}
      <div className={cn('flex flex-col gap-1 max-w-[75%]', isUser && 'items-end')}>
        <div
          className={cn(
            'px-4 py-2.5 rounded-2xl text-sm leading-relaxed',
            isUser
              ? 'bg-primary-500 text-white rounded-tr-sm'
              : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-card rounded-tl-sm border border-slate-100 dark:border-slate-700',
          )}
        >
          {content}
        </div>
        <span className="text-[10px] text-slate-400 dark:text-slate-500 px-1">
          {formatRelativeTime(createdAt)}
        </span>
      </div>
    </div>
  );
};

// ─── Typing Indicator ─────────────────────────────────────────────────────────

const TypingIndicator = () => (
  <div className="flex gap-3 animate-fade-in">
    <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-sm text-white">
      🧠
    </div>
    <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-card rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  </div>
);

// ─── Suggestion Chip ──────────────────────────────────────────────────────────

const SuggestionChip = ({ label }: { label: string }) => (
  <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 cursor-default select-none">
    {label}
  </span>
);
