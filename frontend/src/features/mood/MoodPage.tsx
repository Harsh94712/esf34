// ─── Mood Tracker Page ────────────────────────────────────────────────────────

import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useMoodStore } from '@/store/moodStore';
import { useLanguage } from '@/hooks/useLanguage';
import { useToast } from '@/components/ui';
import { cn } from '@/utils/cn';
import { MOOD_OPTIONS, ROUTES } from '@/utils/constants';
import type { MoodKey } from '@/utils/constants';
import { formatRelativeTime } from '@/utils/formatters';

// ─── Mood Calendar ────────────────────────────────────────────────────────────

const MoodCalendar = () => {
  const { logs } = useMoodStore();
  const { isHindi } = useLanguage();

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const logMap = useMemo(() => {
    const map: Record<string, typeof MOOD_OPTIONS[number]> = {};
    logs.forEach((log) => {
      const opt = MOOD_OPTIONS.find((m) => m.key === log.mood);
      if (opt) map[log.date] = opt;
    });
    return map;
  }, [logs]);

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const monthName = new Date(viewYear, viewMonth).toLocaleDateString(
    isHindi ? 'hi-IN' : 'en-IN',
    { month: 'long', year: 'numeric' },
  );

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  };

  const dayLabels = isHindi
    ? ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900 dark:text-white">
          {isHindi ? 'मूड कैलेंडर' : 'Mood Calendar'}
        </h3>
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <svg className="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300 min-w-[120px] text-center">{monthName}</span>
          <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <svg className="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 mb-1">
        {dayLabels.map((d) => (
          <div key={d} className="text-center text-[10px] font-medium text-slate-400 dark:text-slate-500 py-1">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const moodOpt = logMap[dateStr];
          const isToday =
            day === today.getDate() &&
            viewMonth === today.getMonth() &&
            viewYear === today.getFullYear();

          return (
            <div
              key={day}
              title={moodOpt ? `${moodOpt.label}: ${dateStr}` : dateStr}
              className={cn(
                'aspect-square flex items-center justify-center rounded-lg text-xs font-medium transition-all',
                isToday && !moodOpt && 'ring-2 ring-primary-400 ring-offset-1',
                moodOpt ? 'text-base cursor-default' : 'text-slate-400 dark:text-slate-600',
              )}
              style={moodOpt ? { backgroundColor: `${moodOpt.color}22` } : undefined}
            >
              {moodOpt ? (
                <span title={moodOpt.label}>{moodOpt.emoji}</span>
              ) : (
                <span className={cn(isToday && 'text-primary-500 font-bold')}>{day}</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-2">
        {MOOD_OPTIONS.map((m) => (
          <span key={m.key} className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
            <span>{m.emoji}</span>
            <span>{isHindi ? m.labelHi : m.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
};

// ─── Recent History ───────────────────────────────────────────────────────────

const MoodHistory = () => {
  const { logs } = useMoodStore();
  const { isHindi } = useLanguage();
  const recent = logs.slice(0, 7);

  if (recent.length === 0) return null;

  return (
    <div className="card">
      <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
        {isHindi ? 'हाल की एंट्री' : 'Recent Entries'}
      </h3>
      <div className="space-y-2">
        {recent.map((log) => {
          const opt = MOOD_OPTIONS.find((m) => m.key === log.mood);
          return (
            <div key={log.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <span className="text-2xl shrink-0">{opt?.emoji ?? '😐'}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {isHindi ? opt?.labelHi : opt?.label}
                  </span>
                  <span className="text-[10px] text-slate-400">{formatRelativeTime(log.timestamp)}</span>
                </div>
                {log.note && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{log.note}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export const MoodPage = () => {
  const { user } = useAuthStore();
  const { todayLog, isLoading, isSaving, loadMoodData, logMood } = useMoodStore();
  const { isHindi } = useLanguage();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [selectedMood, setSelectedMood] = useState<MoodKey | null>(null);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const userId = user?.id ?? '';

  useEffect(() => {
    if (userId) void loadMoodData(userId);
  }, [userId, loadMoodData]);

  // Pre-fill if today's mood already logged
  useEffect(() => {
    if (todayLog) {
      setSelectedMood(todayLog.mood as MoodKey);
      setNote(todayLog.note);
      setSubmitted(true);
    }
  }, [todayLog]);

  const handleSubmit = async () => {
    if (!selectedMood) return;
    const opt = MOOD_OPTIONS.find((m) => m.key === selectedMood)!;
    try {
      await logMood(userId, selectedMood, opt.score, note);
      setSubmitted(true);
      success(
        isHindi ? 'मूड सेव हो गया!' : 'Mood saved!',
        isHindi ? 'आपका मूड सफलतापूर्वक दर्ज किया गया।' : 'Your mood has been recorded.',
      );
    } catch (err) {
      console.error('Mood save error:', err);
      const errMsg = err instanceof Error ? err.message : (isHindi ? 'सेव नहीं हो सका' : 'Could not save mood');
      error(errMsg);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {isHindi ? 'मूड ट्रैकर' : 'Mood Tracker'}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isHindi ? 'अपनी भावनाओं को ट्रैक करें' : 'Track your emotions and discover patterns'}
          </p>
        </div>
        <button
          onClick={() => navigate(ROUTES.ANALYTICS)}
          className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline"
        >
          {isHindi ? 'एनालिटिक्स देखें →' : 'View Analytics →'}
        </button>
      </div>

      {/* Check-in card */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              {isHindi ? 'आज का मूड' : "Today's Check-in"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {new Date().toLocaleDateString(isHindi ? 'hi-IN' : 'en-IN', {
                weekday: 'long', day: 'numeric', month: 'long',
              })}
            </p>
          </div>
          {submitted && todayLog && (
            <button
              onClick={() => setSubmitted(false)}
              className="text-xs text-primary-600 dark:text-primary-400 hover:underline"
            >
              {isHindi ? 'बदलें' : 'Edit'}
            </button>
          )}
        </div>

        {submitted && todayLog ? (
          // Submitted state
          <div className="flex flex-col items-center py-6 animate-fade-in">
            <span className="text-6xl mb-3">
              {MOOD_OPTIONS.find((m) => m.key === todayLog.mood)?.emoji ?? '😐'}
            </span>
            <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              {isHindi
                ? MOOD_OPTIONS.find((m) => m.key === todayLog.mood)?.labelHi
                : MOOD_OPTIONS.find((m) => m.key === todayLog.mood)?.label}
            </p>
            {todayLog.note && (
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 text-center max-w-xs">
                "{todayLog.note}"
              </p>
            )}
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {isHindi ? 'आज का मूड दर्ज है' : "Today's mood logged"}
            </span>
          </div>
        ) : (
          // Selection state
          <>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-5" role="group" aria-label="Select mood">
              {MOOD_OPTIONS.map((opt) => {
                const isActive = selectedMood === opt.key;
                return (
                  <button
                    key={opt.key}
                    onClick={() => setSelectedMood(opt.key as MoodKey)}
                    aria-pressed={isActive}
                    aria-label={isHindi ? opt.labelHi : opt.label}
                    className={cn(
                      'flex flex-col items-center gap-1.5 rounded-2xl border-2 py-3 px-1 transition-all duration-150',
                      isActive
                        ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/30 shadow-soft scale-105'
                        : 'border-slate-100 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800',
                    )}
                  >
                    <span className="text-2xl sm:text-3xl">{opt.emoji}</span>
                    <span className={cn(
                      'text-[10px] font-medium text-center leading-tight',
                      isActive ? 'text-primary-700 dark:text-primary-300' : 'text-slate-500 dark:text-slate-400',
                    )}>
                      {isHindi ? opt.labelHi : opt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {isHindi ? 'नोट (वैकल्पिक)' : 'Note (optional)'}
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={isHindi ? 'आज आप कैसा महसूस कर रहे हैं?' : 'How are you feeling today?'}
                className={cn(
                  'w-full rounded-xl border border-slate-200 dark:border-slate-700',
                  'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100',
                  'placeholder:text-slate-400 text-sm px-3.5 py-2.5 resize-none outline-none',
                  'focus:border-primary-400 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/40',
                )}
              />
            </div>

            <button
              onClick={() => void handleSubmit()}
              disabled={!selectedMood || isSaving || isLoading}
              className={cn(
                'w-full h-11 rounded-xl text-sm font-medium transition-all duration-150',
                selectedMood && !isSaving
                  ? 'bg-primary-500 hover:bg-primary-600 text-white shadow-glow'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed',
              )}
            >
              {isSaving ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  {isHindi ? 'सेव हो रहा है...' : 'Saving...'}
                </span>
              ) : (
                isHindi ? 'मूड सेव करें' : 'Save Mood'
              )}
            </button>
          </>
        )}
      </div>

      {/* Calendar + History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <MoodCalendar />
        <MoodHistory />
      </div>
    </div>
  );
};
