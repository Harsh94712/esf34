// ─── Analytics Page ───────────────────────────────────────────────────────────

import { useEffect, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useAuthStore } from '@/store/authStore';
import { useMoodStore } from '@/store/moodStore';
import { useLanguage } from '@/hooks/useLanguage';
import { Spinner } from '@/components/ui';
import { cn } from '@/utils/cn';
import { MOOD_OPTIONS } from '@/utils/constants';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const computeStreak = (logs: { date: string }[]): number => {
  if (logs.length === 0) return 0;
  const dates = [...new Set(logs.map((l) => l.date))].sort().reverse();
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < dates.length; i++) {
    const expected = new Date(today);
    expected.setDate(today.getDate() - i);
    const exp = `${expected.getFullYear()}-${String(expected.getMonth() + 1).padStart(2, '0')}-${String(expected.getDate()).padStart(2, '0')}`;
    if (dates[i] === exp) streak++;
    else break;
  }
  return streak;
};

// ─── Stat Card ────────────────────────────────────────────────────────────────

const StatCard = ({ icon, label, value, sub, color }: {
  icon: string; label: string; value: string | number; sub?: string; color: string;
}) => (
  <div className={cn('flex items-center gap-4 rounded-2xl border p-4', 'bg-white dark:bg-slate-800/60 border-slate-100 dark:border-slate-700/60')}>
    <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl', color)}>{icon}</div>
    <div>
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-xl font-bold text-slate-900 dark:text-white">{value}</p>
      {sub && <p className="text-[11px] text-slate-400">{sub}</p>}
    </div>
  </div>
);

// ─── Custom Tooltip ───────────────────────────────────────────────────────────

const MoodTooltip = ({ active, payload, label }: {
  active?: boolean; payload?: { value: number }[]; label?: string;
}) => {
  if (!active || !payload?.length) return null;
  const score = payload[0]?.value ?? 0;
  const opt = [...MOOD_OPTIONS].sort((a, b) => Math.abs(a.score - score) - Math.abs(b.score - score))[0];
  return (
    <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg px-3 py-2 text-xs">
      <p className="font-medium text-slate-700 dark:text-slate-300">{label}</p>
      <p className="text-slate-500">{opt?.emoji} Score: {score.toFixed(1)}</p>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export const AnalyticsPage = () => {
  const { user } = useAuthStore();
  const { logs, isLoading, loadMoodData } = useMoodStore();
  const { isHindi } = useLanguage();

  const userId = user?.id ?? '';

  useEffect(() => {
    if (userId) void loadMoodData(userId);
  }, [userId, loadMoodData]);

  // ── Derived data ────────────────────────────────────────────────────────────

  const streak = useMemo(() => computeStreak(logs), [logs]);

  const avgScore = useMemo(() => {
    if (!logs.length) return 0;
    return logs.reduce((s, l) => s + l.moodScore, 0) / logs.length;
  }, [logs]);

  // Last 7 days line chart
  const weeklyData = useMemo(() => {
    const days: { date: string; label: string; score: number | null }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const log = logs.find((l) => l.date === dateStr);
      days.push({
        date: dateStr,
        label: d.toLocaleDateString(isHindi ? 'hi-IN' : 'en-IN', { weekday: 'short' }),
        score: log ? log.moodScore : null,
      });
    }
    return days;
  }, [logs, isHindi]);

  // Last 30 days bar chart
  const monthlyData = useMemo(() => {
    const days: { label: string; score: number | null }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const log = logs.find((l) => l.date === dateStr);
      days.push({
        label: String(d.getDate()),
        score: log ? log.moodScore : null,
      });
    }
    return days;
  }, [logs]);

  // Pie chart — mood distribution
  const pieData = useMemo(() => {
    const counts: Record<string, number> = {};
    logs.forEach((l) => { counts[l.mood] = (counts[l.mood] ?? 0) + 1; });
    return MOOD_OPTIONS
      .filter((m) => counts[m.key])
      .map((m) => ({
        name: isHindi ? m.labelHi : m.label,
        value: counts[m.key] ?? 0,
        color: m.color,
        emoji: m.emoji,
      }));
  }, [logs, isHindi]);

  const topMood = useMemo(() => {
    if (!pieData.length) return null;
    return [...pieData].sort((a, b) => b.value - a.value)[0];
  }, [pieData]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" className="text-primary-400" />
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="max-w-3xl mx-auto animate-fade-in">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
          {isHindi ? 'एनालिटिक्स' : 'Analytics'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">
          {isHindi ? 'अपने मूड के रुझान देखें' : 'Visualise your mood trends'}
        </p>
        <div className="flex flex-col items-center justify-center py-20 text-center card">
          <span className="text-5xl mb-4">📊</span>
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">
            {isHindi ? 'अभी तक कोई डेटा नहीं' : 'No data yet'}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
            {isHindi
              ? 'मूड ट्रैक करना शुरू करें और यहाँ अपने रुझान देखें।'
              : 'Start logging your mood to see trends and insights here.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {isHindi ? 'एनालिटिक्स' : 'Analytics'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {isHindi ? 'आपके मूड और वेलनेस के रुझान' : 'Your mood and wellness trends'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon="🔥" label={isHindi ? 'वर्तमान स्ट्रीक' : 'Current Streak'} value={`${streak} ${isHindi ? 'दिन' : 'days'}`} color="bg-orange-50 dark:bg-orange-900/20" />
        <StatCard icon="📊" label={isHindi ? 'औसत मूड' : 'Avg Mood Score'} value={avgScore.toFixed(1)} sub="/5" color="bg-blue-50 dark:bg-blue-900/20" />
        <StatCard icon="📅" label={isHindi ? 'कुल एंट्री' : 'Total Entries'} value={logs.length} color="bg-purple-50 dark:bg-purple-900/20" />
        <StatCard
          icon={topMood?.emoji ?? '😊'}
          label={isHindi ? 'सबसे आम मूड' : 'Most Common Mood'}
          value={topMood?.name ?? '—'}
          color="bg-emerald-50 dark:bg-emerald-900/20"
        />
      </div>

      {/* Weekly line chart */}
      <div className="card">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
          {isHindi ? 'साप्ताहिक मूड ट्रेंड' : 'Weekly Mood Trend'}
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={weeklyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <Tooltip content={<MoodTooltip />} />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#6366f1"
              strokeWidth={2.5}
              dot={{ fill: '#6366f1', r: 4 }}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly bar chart + Pie side by side */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
            {isHindi ? 'मासिक मूड' : 'Monthly Mood (30 days)'}
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#94a3b8' }} interval={4} />
              <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip content={<MoodTooltip />} />
              <Bar dataKey="score" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
            {isHindi ? 'मूड वितरण' : 'Mood Distribution'}
          </h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [`${v} entries`, n]} />
                <Legend
                  formatter={(value) => <span className="text-xs text-slate-600 dark:text-slate-400">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-44 text-slate-400 text-sm">
              {isHindi ? 'डेटा नहीं' : 'No data'}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
