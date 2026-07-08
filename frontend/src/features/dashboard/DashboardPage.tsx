// ─── Dashboard Page ───────────────────────────────────────────────────────────
// Phase 6: Live mood widgets, streak, journal quick-access, wellness tip.

import { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { useMoodStore } from '@/store/moodStore';
import { useChatStore } from '@/store/chatStore';
import { useLanguage } from '@/hooks/useLanguage';
import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/utils/cn';
import { ROUTES, MOOD_OPTIONS } from '@/utils/constants';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getGreetingKey = (): string => {
  const h = new Date().getHours();
  if (h >= 5  && h < 12) return 'greeting.morning';
  if (h >= 12 && h < 17) return 'greeting.afternoon';
  if (h >= 17 && h < 21) return 'greeting.evening';
  return 'greeting.night';
};

const computeStreak = (logs: { date: string }[]): number => {
  if (!logs.length) return 0;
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

const QUOTES_EN = [
  { text: "You don't have to be positive all the time. It's perfectly okay to feel sad, angry, annoyed, frustrated, or overwhelmed.", author: 'Lori Deschene' },
  { text: "Mental health is not a destination, but a process. It's about how you drive, not where you're going.", author: 'Noam Shpancer' },
  { text: 'Self-care is not self-indulgence. Self-care is self-preservation.', author: 'Audre Lorde' },
  { text: "There is hope, even when your brain tells you there isn't.", author: 'John Green' },
  { text: 'You are enough just as you are. Each emotion you feel, everything in your life — it all belongs.', author: 'Anne Lamott' },
];

const QUOTES_HI = [
  { text: 'मन की शांति सबसे बड़ी संपत्ति है।', author: 'महात्मा गांधी' },
  { text: 'खुशी बाहर नहीं, भीतर है।', author: 'स्वामी विवेकानंद' },
  { text: 'अपने मन को प्रशिक्षित करो, शरीर अपने आप अनुसरण करेगा।', author: 'अज्ञात' },
  { text: 'जो बीत गया उसकी चिंता मत करो, जो आने वाला है उसकी तैयारी करो।', author: 'चाणक्य' },
  { text: 'हर दिन एक नई शुरुआत है।', author: 'अज्ञात' },
];

const TIPS_EN = [
  'Take 5 deep breaths whenever you feel overwhelmed — it activates your parasympathetic nervous system.',
  'Spend 10 minutes in nature today. Even a short walk outside can reduce cortisol levels.',
  'Write down 3 things you\'re grateful for. Gratitude practice rewires the brain toward positivity.',
  'Stay hydrated — dehydration is a common but overlooked trigger for anxiety and poor mood.',
  'Limit screen time before bed. Blue light disrupts melatonin and affects sleep quality.',
  'Reach out to a friend or family member today. Social connection is vital for mental health.',
  'Try the 5-4-3-2-1 grounding technique: name 5 things you see, 4 you touch, 3 you hear, 2 you smell, 1 you taste.',
];

const TIPS_HI = [
  'जब भी अभिभूत महसूस करें, 5 गहरी सांसें लें — यह आपके तंत्रिका तंत्र को शांत करता है।',
  'आज 10 मिनट प्रकृति में बिताएं। थोड़ी सी टहलाई भी तनाव कम कर सकती है।',
  'तीन चीजें लिखें जिनके लिए आप आभारी हैं। कृतज्ञता अभ्यास मस्तिष्क को सकारात्मकता की ओर ले जाता है।',
  'पर्याप्त पानी पिएं — निर्जलीकरण चिंता और खराब मूड का एक सामान्य कारण है।',
  'सोने से पहले स्क्रीन समय सीमित करें। नीली रोशनी नींद की गुणवत्ता को प्रभावित करती है।',
];

const useDailyContent = (isHindi: boolean) =>
  useMemo(() => {
    const doy = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86_400_000,
    );
    const quotes = isHindi ? QUOTES_HI : QUOTES_EN;
    const tips   = isHindi ? TIPS_HI   : TIPS_EN;
    return { quote: quotes[doy % quotes.length]!, tip: tips[doy % tips.length]! };
  }, [isHindi]);

// ─── Sub-components ───────────────────────────────────────────────────────────

interface QuickActionCardProps {
  to: string;
  gradient: string;
  iconBg: string;
  icon: React.ReactNode;
  label: string;
  description: string;
}

const QuickActionCard = ({ to, gradient, iconBg, icon, label, description }: QuickActionCardProps) => (
  <Link
    to={to}
    className={cn(
      'group relative overflow-hidden rounded-2xl p-5',
      'border border-white/20 dark:border-slate-700/60',
      'transition-all duration-200 hover:-translate-y-1 hover:shadow-lg',
      'bg-white dark:bg-slate-800/60',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
    )}
  >
    <div className={cn('absolute inset-x-0 top-0 h-1 rounded-t-2xl', gradient)} />
    <div className={cn('mb-3 flex h-11 w-11 items-center justify-center rounded-xl', iconBg)}>
      {icon}
    </div>
    <p className="font-semibold text-slate-900 dark:text-white text-sm">{label}</p>
    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
  </Link>
);

const StatCard = ({ label, value, sub, icon, color }: {
  label: string; value: string; sub?: string; icon: string; color: string;
}) => (
  <div className={cn('flex items-center gap-4 rounded-2xl border p-4', 'bg-white dark:bg-slate-800/60 border-slate-100 dark:border-slate-700/60')}>
    <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl', color)}>{icon}</div>
    <div className="min-w-0">
      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{label}</p>
      <p className="text-xl font-bold text-slate-900 dark:text-white">{value}</p>
      {sub && <p className="text-[11px] text-slate-400 dark:text-slate-500">{sub}</p>}
    </div>
  </div>
);

const InfoRow = ({ label, value, icon }: { label: string; value: string; icon: string }) => (
  <div className="flex items-start gap-3">
    <span className="text-lg shrink-0" aria-hidden="true">{icon}</span>
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">{label}</p>
      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{value}</p>
    </div>
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────

export const DashboardPage = () => {
  const { t }       = useTranslation('dashboard');
  const { isHindi } = useLanguage();
  const { user }    = useAuthStore();
  const { logs, todayLog, loadMoodData } = useMoodStore();
  const { sessions, loadSessions } = useChatStore();
  const navigate    = useNavigate();
  const firstName   = user?.fullName?.split(' ')[0] ?? 'there';
  const { quote, tip } = useDailyContent(isHindi);

  const userId = user?.id ?? '';

  useEffect(() => {
    if (userId) {
      void loadMoodData(userId);
      void loadSessions(userId);
    }
  }, [userId, loadMoodData, loadSessions]);

  const streak = useMemo(() => computeStreak(logs), [logs]);
  const avgScore = useMemo(() => {
    if (!logs.length) return null;
    return (logs.reduce((s, l) => s + l.moodScore, 0) / logs.length).toFixed(1);
  }, [logs]);

  const todayMoodOpt = todayLog ? MOOD_OPTIONS.find((m) => m.key === todayLog.mood) : null;

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(isHindi ? 'hi-IN' : 'en-IN', {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : null;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">

      {/* ── Welcome card ──────────────────────────────────────────────────── */}
      <div className={cn(
        'relative overflow-hidden rounded-3xl p-6 sm:p-8',
        'bg-gradient-to-br from-primary-500 via-primary-600 to-accent-600',
        'text-white shadow-lg',
      )}>
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-40 w-40 rounded-full bg-accent-400/20 blur-2xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center gap-4">
          <Avatar src={user?.avatarUrl} name={user?.fullName ?? 'User'} size="2xl" className="ring-4 ring-white/30 shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-white/70">{isHindi ? 'स्वागत है' : 'Welcome back'}</p>
            <h2 className="text-2xl sm:text-3xl font-bold truncate">
              {t(getGreetingKey(), { name: firstName })}
            </h2>
            <p className="mt-1.5 text-sm text-white/75 leading-relaxed max-w-lg">
              {isHindi
                ? 'आज आप कैसे हैं? अपने मन का ख्याल रखें — हम यहाँ आपके साथ हैं।'
                : "How are you feeling today? Take a moment for yourself — we're here with you."}
            </p>
            {joinedDate && (
              <p className="mt-2 text-xs text-white/50">
                {isHindi ? `${joinedDate} से सदस्य` : `Member since ${joinedDate}`}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── Live Stats row ─────────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t('summary.streak')}
          value={streak > 0 ? `${streak} ${isHindi ? 'दिन' : 'days'}` : '—'}
          sub={streak > 0 ? (isHindi ? 'शानदार!' : 'Keep it up!') : (isHindi ? 'चेक-इन शुरू करें' : 'Start checking in')}
          icon="🔥"
          color="bg-orange-50 dark:bg-orange-900/20"
        />
        <StatCard
          label={t('summary.averageMood')}
          value={avgScore ?? '—'}
          sub={avgScore ? `/ 5 · ${logs.length} ${isHindi ? 'एंट्री' : 'entries'}` : (isHindi ? 'कोई डेटा नहीं' : 'No data yet')}
          icon={todayMoodOpt?.emoji ?? '😊'}
          color="bg-yellow-50 dark:bg-yellow-900/20"
        />
        <StatCard
          label={t('summary.totalCheckIns')}
          value={String(logs.length)}
          sub={isHindi ? 'कुल मूड लॉग' : 'Total mood logs'}
          icon="📅"
          color="bg-blue-50 dark:bg-blue-900/20"
        />
        <StatCard
          label={t('summary.chatSessions')}
          value={String(sessions.length)}
          sub={isHindi ? 'कुल' : 'Total'}
          icon="💬"
          color="bg-purple-50 dark:bg-purple-900/20"
        />
      </div>

      {/* ── Today's Mood widget ────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={cn('rounded-2xl border p-5', 'bg-white dark:bg-slate-800/60 border-slate-100 dark:border-slate-700/60')}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
              {isHindi ? 'आज का मूड' : "Today's Mood"}
            </h3>
            <Link to={ROUTES.MOOD} className="text-xs text-primary-600 dark:text-primary-400 hover:underline">
              {todayLog ? (isHindi ? 'बदलें' : 'Edit') : (isHindi ? 'लॉग करें' : 'Log now')} →
            </Link>
          </div>
          {todayMoodOpt ? (
            <div className="flex items-center gap-3">
              <span className="text-4xl">{todayMoodOpt.emoji}</span>
              <div>
                <p className="font-semibold text-slate-800 dark:text-slate-100">
                  {isHindi ? todayMoodOpt.labelHi : todayMoodOpt.label}
                </p>
                {todayLog?.note && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{todayLog.note}</p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center py-4 text-center">
              <span className="text-3xl mb-2">🌤️</span>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {isHindi ? 'आज का मूड अभी दर्ज नहीं हुआ' : "You haven't logged today's mood yet"}
              </p>
            </div>
          )}
        </div>

        {/* Last 5 mood entries */}
        <div className={cn('rounded-2xl border p-5', 'bg-white dark:bg-slate-800/60 border-slate-100 dark:border-slate-700/60')}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
              {isHindi ? 'हाल की गतिविधि' : 'Recent Activity'}
            </h3>
            <Link to={ROUTES.ANALYTICS} className="text-xs text-primary-600 dark:text-primary-400 hover:underline">
              {isHindi ? 'सभी देखें' : 'View all'} →
            </Link>
          </div>
          {logs.length === 0 ? (
            <div className="flex flex-col items-center py-4 text-center">
              <span className="text-3xl mb-2">📊</span>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {isHindi ? 'अभी तक कोई डेटा नहीं' : 'No activity yet'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {logs.slice(0, 4).map((log) => {
                const opt = MOOD_OPTIONS.find((m) => m.key === log.mood);
                return (
                  <div key={log.id} className="flex items-center gap-2">
                    <span className="text-lg">{opt?.emoji}</span>
                    <span className="text-xs text-slate-600 dark:text-slate-300 flex-1">
                      {isHindi ? opt?.labelHi : opt?.label}
                    </span>
                    <span className="text-[10px] text-slate-400">{log.date}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── User info card ─────────────────────────────────────────────────── */}
      <div className={cn('rounded-2xl border p-5', 'bg-white dark:bg-slate-800/60 border-slate-100 dark:border-slate-700/60')}>
        <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
          {isHindi ? 'आपकी जानकारी' : 'Your Information'}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <InfoRow label={isHindi ? 'नाम' : 'Name'} value={user?.fullName ?? '—'} icon="👤" />
          <InfoRow label={isHindi ? 'ईमेल' : 'Email'} value={user?.email ?? '—'} icon="✉️" />
          <InfoRow label={isHindi ? 'भाषा' : 'Language'} value={user?.languagePreference === 'hi' ? 'हिंदी' : 'English'} icon="🌐" />
          <InfoRow
            label={isHindi ? 'भूमिका' : 'Role'}
            value={user?.role === 'admin' ? (isHindi ? 'व्यवस्थापक' : 'Admin') : (isHindi ? 'उपयोगकर्ता' : 'User')}
            icon="🎖️"
          />
        </div>
        <div className="mt-4 flex justify-end">
          <button onClick={() => navigate(ROUTES.PROFILE)} className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline">
            {isHindi ? 'प्रोफ़ाइल संपादित करें →' : 'Edit profile →'}
          </button>
        </div>
      </div>

      {/* ── Quote + Tip ────────────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={cn('relative overflow-hidden rounded-2xl p-5', 'bg-gradient-to-br from-accent-50 to-primary-50', 'dark:from-accent-900/20 dark:to-primary-900/20', 'border border-accent-100 dark:border-accent-800/40')}>
          <div className="mb-3 flex items-center gap-2">
            <span className="text-lg">✨</span>
            <p className="text-xs font-semibold uppercase tracking-wide text-accent-700 dark:text-accent-400">
              {isHindi ? 'आज का प्रेरक विचार' : "Today's Motivation"}
            </p>
          </div>
          <blockquote className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed italic">"{quote.text}"</blockquote>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-medium">— {quote.author}</p>
        </div>

        <div className={cn('relative overflow-hidden rounded-2xl p-5', 'bg-gradient-to-br from-emerald-50 to-teal-50', 'dark:from-emerald-900/20 dark:to-teal-900/20', 'border border-emerald-100 dark:border-emerald-800/40')}>
          <div className="mb-3 flex items-center gap-2">
            <span className="text-lg">🌱</span>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              {isHindi ? 'आज का स्वास्थ्य सुझाव' : 'Wellness Tip of the Day'}
            </p>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{tip}</p>
        </div>
      </div>

      {/* ── Quick actions ──────────────────────────────────────────────────── */}
      <div>
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {t('quickActions.title')}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <QuickActionCard
            to={ROUTES.MOOD}
            gradient="bg-gradient-to-r from-yellow-400 to-orange-400"
            iconBg="bg-yellow-50 dark:bg-yellow-900/30"
            icon={<svg className="h-6 w-6 text-yellow-600 dark:text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            label={isHindi ? 'मूड ट्रैक करें' : 'Track Mood'}
            description={isHindi ? 'आज का मूड दर्ज करें' : 'Log how you feel today'}
          />
          <QuickActionCard
            to={ROUTES.WELLNESS}
            gradient="bg-gradient-to-r from-emerald-400 to-teal-400"
            iconBg="bg-emerald-50 dark:bg-emerald-900/30"
            icon={<svg className="h-6 w-6 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>}
            label={isHindi ? 'जर्नल लिखें' : 'Write Journal'}
            description={isHindi ? 'अपने विचार लिखें' : 'Reflect on your day'}
          />
          <QuickActionCard
            to={ROUTES.ANALYTICS}
            gradient="bg-gradient-to-r from-blue-400 to-cyan-400"
            iconBg="bg-blue-50 dark:bg-blue-900/30"
            icon={<svg className="h-6 w-6 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
            label={isHindi ? 'एनालिटिक्स देखें' : 'View Analytics'}
            description={isHindi ? 'अपना मूड इतिहास देखें' : 'See your wellness trends'}
          />
          <QuickActionCard
            to={ROUTES.CHAT}
            gradient="bg-gradient-to-r from-primary-500 to-accent-500"
            iconBg="bg-primary-50 dark:bg-primary-900/30"
            icon={<svg className="h-6 w-6 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>}
            label={isHindi ? 'AI से चैट करें' : 'Start AI Chat'}
            description={isHindi ? 'अपने AI साथी से बात करें' : 'Talk to your AI companion'}
          />
        </div>
      </div>

    </div>
  );
};
