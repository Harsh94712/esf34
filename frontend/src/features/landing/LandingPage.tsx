// ─── Landing Page ─────────────────────────────────────────────────────────────
// Public marketing page at /
// Sections: Navbar → Hero → Features → How It Works → CTA → Footer

import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui';
import { useLanguage } from '@/hooks/useLanguage';
import { ROUTES } from '@/utils/constants';

// ─── Feature cards data ───────────────────────────────────────────────────────

const FEATURES = [
  {
    emoji: '🤖',
    titleEn: 'AI-Powered Chat',
    titleHi: 'AI-चालित चैट',
    descEn: 'Talk to a compassionate AI assistant trained for mental wellness support — available 24/7.',
    descHi: 'एक सहानुभूतिपूर्ण AI सहायक से बात करें जो मानसिक स्वास्थ्य सहायता के लिए तैयार है — 24/7 उपलब्ध।',
  },
  {
    emoji: '🌐',
    titleEn: 'Bilingual Support',
    titleHi: 'द्विभाषी सहायता',
    descEn: 'Communicate naturally in English or Hindi — switch languages mid-conversation.',
    descHi: 'अंग्रेज़ी या हिंदी में स्वाभाविक रूप से बातचीत करें — बातचीत के बीच में भाषा बदलें।',
  },
  {
    emoji: '📊',
    titleEn: 'Mood Tracking',
    titleHi: 'मूड ट्रैकिंग',
    descEn: 'Log your daily mood and discover patterns over time with beautiful visual charts.',
    descHi: 'अपना दैनिक मूड दर्ज करें और सुंदर चार्ट के साथ समय के साथ पैटर्न खोजें।',
  },
  {
    emoji: '💡',
    titleEn: 'Personalised Tips',
    titleHi: 'व्यक्तिगत सुझाव',
    descEn: 'Get AI-curated wellness recommendations based on your mood trends and conversations.',
    descHi: 'अपने मूड ट्रेंड और बातचीत के आधार पर AI-क्यूरेटेड wellness सुझाव प्राप्त करें।',
  },
  {
    emoji: '🔒',
    titleEn: 'Private & Secure',
    titleHi: 'निजी और सुरक्षित',
    descEn: 'End-to-end security with JWT authentication. Your conversations are yours alone.',
    descHi: 'JWT प्रमाणीकरण के साथ एंड-टू-एंड सुरक्षा। आपकी बातचीत केवल आपकी है।',
  },
  {
    emoji: '🆘',
    titleEn: 'Crisis Support',
    titleHi: 'संकट सहायता',
    descEn: 'Immediate access to verified Indian mental health helplines when you need them most.',
    descHi: 'जब आपको सबसे ज़्यादा ज़रूरत हो, सत्यापित भारतीय मानसिक स्वास्थ्य हेल्पलाइन तक तत्काल पहुँच।',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    titleEn: 'Create an account',
    titleHi: 'खाता बनाएं',
    descEn: 'Sign up in seconds. Choose your preferred language — English or Hindi.',
    descHi: 'कुछ सेकंड में साइन अप करें। अपनी पसंदीदा भाषा चुनें।',
  },
  {
    step: '02',
    titleEn: 'Start a conversation',
    titleHi: 'बातचीत शुरू करें',
    descEn: 'Chat with our AI about how you\'re feeling — no judgment, complete privacy.',
    descHi: 'हमारे AI से बात करें कि आप कैसा महसूस कर रहे हैं — कोई निर्णय नहीं, पूर्ण गोपनीयता।',
  },
  {
    step: '03',
    titleEn: 'Track your mood',
    titleHi: 'अपना मूड ट्रैक करें',
    descEn: 'Do a daily check-in. Watch your wellness journey unfold on your dashboard.',
    descHi: 'रोज़ चेक-इन करें। अपने डैशबोर्ड पर अपनी wellness यात्रा देखें।',
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

const LandingNav = ({ isHindi, onToggleLanguage }: { isHindi: boolean; onToggleLanguage: () => void }) => (
  <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-sm border-b border-slate-100">
    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-accent-500">
          <span className="text-sm font-bold text-white" aria-hidden="true">M</span>
        </div>
        <span className="font-semibold text-slate-900">MindBridge AI</span>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleLanguage}
          className="hidden sm:flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          aria-label={isHindi ? 'Switch to English' : 'हिंदी में बदलें'}
        >
          {isHindi ? 'English' : 'हिंदी'}
        </button>
        <Link
          to={ROUTES.LOGIN}
          className="h-8 px-4 text-sm font-medium text-slate-600 hover:text-slate-900 flex items-center transition-colors"
        >
          Sign In
        </Link>
        <Link
          to={ROUTES.REGISTER}
          className="h-8 px-4 rounded-xl bg-primary-500 text-sm font-medium text-white hover:bg-primary-600 flex items-center transition-colors"
        >
          Get Started
        </Link>
      </div>
    </div>
  </nav>
);

// ─── Page ─────────────────────────────────────────────────────────────────────

export const LandingPage = () => {
  const { isHindi, toggleLanguage } = useLanguage();

  const t = (en: string, hi: string) => isHindi ? hi : en;

  return (
    <div className="min-h-screen bg-white">
      <LandingNav isHindi={isHindi} onToggleLanguage={toggleLanguage} />

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-accent-50 py-20 sm:py-28">
        {/* Decorative blobs */}
        <div aria-hidden="true" className="pointer-events-none absolute -top-40 -right-32 h-96 w-96 rounded-full bg-primary-200 opacity-20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-accent-200 opacity-20 blur-3xl" />

        <div className="relative mx-auto max-w-4xl px-6 text-center">
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-4 py-1.5 text-xs font-medium text-primary-700">
            <span className="h-1.5 w-1.5 rounded-full bg-primary-500 animate-pulse-soft" aria-hidden="true" />
            {t('Bilingual Mental Wellness AI', 'द्विभाषी मानसिक स्वास्थ्य AI')}
          </div>

          {/* Headline */}
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            {t('Your mind deserves ', 'आपका मन ')}
            <span className="text-gradient">
              {t('compassionate care', 'करुणापूर्ण देखभाल')}
            </span>
            {t('', ' का हकदार है')}
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg text-slate-500 sm:text-xl">
            {t(
              'Talk to an AI that listens. Track your moods. Get personalised wellness tips — all in English and Hindi.',
              'एक AI से बात करें जो सुनता है। अपना मूड ट्रैक करें। व्यक्तिगत wellness सुझाव पाएं — अंग्रेज़ी और हिंदी दोनों में।',
            )}
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to={ROUTES.REGISTER}>
              <Button variant="primary" size="lg">
                {t('Start for free', 'मुफ़्त शुरू करें')}
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Button>
            </Link>
            <Link to={ROUTES.LOGIN}>
              <Button variant="secondary" size="lg">
                {t('Sign in', 'साइन इन करें')}
              </Button>
            </Link>
          </div>

          {/* Social proof nudge */}
          <p className="mt-6 text-sm text-slate-400">
            {t('No credit card required · Free to use · Private by design',
               'क्रेडिट कार्ड की ज़रूरत नहीं · उपयोग के लिए मुफ़्त · डिज़ाइन से निजी')}
          </p>
        </div>
      </section>

      {/* ── Features Grid ─────────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              {t('Everything you need for your wellness journey',
                 'आपकी wellness यात्रा के लिए सब कुछ')}
            </h2>
            <p className="mt-4 text-slate-500">
              {t('Thoughtfully designed features to support your mental health every day.',
                 'हर दिन आपके मानसिक स्वास्थ्य का समर्थन करने के लिए सोच-समझकर डिज़ाइन की गई सुविधाएं।')}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.titleEn}
                className={cn(
                  'group rounded-2xl border border-slate-100 bg-white p-6',
                  'hover:border-primary-200 hover:shadow-soft transition-all duration-200',
                )}
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-2xl">
                  {feature.emoji}
                </div>
                <h3 className="mb-2 font-semibold text-slate-900">
                  {isHindi ? feature.titleHi : feature.titleEn}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {isHindi ? feature.descHi : feature.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────────────────────── */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-4xl px-6">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              {t('How it works', 'यह कैसे काम करता है')}
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.step} className="relative text-center">
                {/* Connector line between steps */}
                {i < HOW_IT_WORKS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute top-7 left-1/2 w-full h-px bg-primary-200"
                  />
                )}
                <div className="relative inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary-500 text-white text-lg font-bold shadow-soft mb-4">
                  {step.step}
                </div>
                <h3 className="mb-2 font-semibold text-slate-900">
                  {isHindi ? step.titleHi : step.titleEn}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {isHindi ? step.descHi : step.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────────────────── */}
      <section className="py-20 bg-gradient-to-br from-primary-600 to-accent-600">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
            {t('Ready to start your wellness journey?',
               'अपनी wellness यात्रा शुरू करने के लिए तैयार हैं?')}
          </h2>
          <p className="mb-8 text-primary-100">
            {t('Join MindBridge AI today. It\'s free, private, and always here for you.',
               'आज MindBridge AI से जुड़ें। यह मुफ़्त, निजी और हमेशा आपके लिए यहाँ है।')}
          </p>
          <Link to={ROUTES.REGISTER}>
            <Button
              variant="secondary"
              size="lg"
              className="bg-white text-primary-700 hover:bg-primary-50 border-0"
            >
              {t('Create your free account', 'अपना मुफ़्त खाता बनाएं')}
            </Button>
          </Link>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="border-t border-slate-100 bg-white py-8">
        <div className="mx-auto max-w-6xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-accent-500">
              <span className="text-xs font-bold text-white" aria-hidden="true">M</span>
            </div>
            <span>MindBridge AI</span>
          </div>
          <p>© {new Date().getFullYear()} MindBridge AI. {t('Built with care for your wellness.', 'आपकी wellness के लिए प्यार से बनाया गया।')}</p>
          <div className="flex gap-4">
            <Link to={ROUTES.LOGIN} className="hover:text-slate-600 transition-colors">
              {t('Sign In', 'साइन इन')}
            </Link>
            <Link to={ROUTES.REGISTER} className="hover:text-slate-600 transition-colors">
              {t('Register', 'रजिस्टर')}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
