// ─── Chat Input ───────────────────────────────────────────────────────────────

import { useState, useRef, useCallback } from 'react';
import { cn } from '@/utils/cn';
import { useChatStore } from '@/store/chatStore';

const MAX_CHARS = 2000;

interface Props {
  userId: string;
}

export const ChatInput = ({ userId }: Props) => {
  const [value, setValue] = useState('');
  const { isSending, sendMessage } = useChatStore();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const canSend = value.trim().length > 0 && !isSending && value.length <= MAX_CHARS;

  const handleSend = useCallback(async () => {
    if (!canSend) return;
    const content = value.trim();
    setValue('');
    // Reset textarea height
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    await sendMessage(content, userId);
  }, [canSend, value, sendMessage, userId]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  // Auto-resize textarea
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  const remaining = MAX_CHARS - value.length;

  return (
    <div className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3">
      <div
        className={cn(
          'flex items-end gap-3 rounded-2xl border px-4 py-3',
          'bg-slate-50 dark:bg-slate-800',
          'border-slate-200 dark:border-slate-700',
          'focus-within:border-primary-400 dark:focus-within:border-primary-500',
          'focus-within:ring-2 focus-within:ring-primary-100 dark:focus-within:ring-primary-900/40',
          'transition-all duration-150',
        )}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Message MindBridge AI… (Enter to send, Shift+Enter for new line)"
          rows={1}
          className={cn(
            'flex-1 resize-none bg-transparent text-sm text-slate-800 dark:text-slate-100',
            'placeholder:text-slate-400 dark:placeholder:text-slate-500',
            'outline-none max-h-40 leading-relaxed',
          )}
          aria-label="Message input"
        />

        <div className="flex items-center gap-2 shrink-0 pb-0.5">
          {/* Character counter — only show when close to limit */}
          {value.length > MAX_CHARS * 0.8 && (
            <span
              className={cn(
                'text-[10px] font-medium tabular-nums',
                remaining < 0 ? 'text-red-500' : 'text-slate-400',
              )}
            >
              {remaining}
            </span>
          )}

          <button
            onClick={() => void handleSend()}
            disabled={!canSend}
            aria-label="Send message"
            className={cn(
              'h-8 w-8 rounded-xl flex items-center justify-center transition-all duration-150',
              canSend
                ? 'bg-primary-500 text-white hover:bg-primary-600 shadow-glow scale-100'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed',
            )}
          >
            {isSending ? (
              <span className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
            ) : (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <p className="mt-1.5 text-center text-[10px] text-slate-400 dark:text-slate-600">
        MindBridge AI may make mistakes. Not a substitute for professional help.
      </p>
    </div>
  );
};
