// ─── Settings Page ────────────────────────────────────────────────────────────
// Sections: Appearance, Language, Notifications, Privacy, Account (logout).

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';
import { useThemeStore } from '@/store/themeStore';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/utils/cn';
import { ROUTES } from '@/utils/constants';

// ─── Reusable primitives ──────────────────────────────────────────────────────

const SectionCard = ({ title, description, children }: {
  title: string; description?: string; children: React.ReactNode;
}) => (
  <div className={cn(
    'rounded-2xl border p-6',
    'bg-white dark:bg-slate-800/60 border-slate-100 dark:border-slate-700/60',
  )}>
    <div className="mb-5">
      <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
      {description && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
    </div>
    {children}
  </div>
);

const SettingRow = ({ label, description, children }: {
  label: string; description?: string; children: React.ReactNode;
}) => (
  <div className="flex items-center justify-between gap-4 py-3 border-b border-slate-100 dark:border-slate-700/60 last:border-0">
    <div className="min-w-0">
      <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{label}</p>
      {description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>}
    </div>
    <div className="shrink-0">{children}</div>
  </div>
);

// Toggle switch
const Toggle = ({ checked, onChange, label }: {
  checked: boolean; onChange: (v: boolean) => void; label: string;
}) => (
  <button
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={cn(
      'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200',
      checked ? 'bg-primary-500' : 'bg-slate-200 dark:bg-slate-600',
    )}
  >
    <span className={cn(
      'inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200',
      checked ? 'translate-x-6' : 'translate-x-1',
    )} />
  </button>
);

// Theme option pill
const ThemePill = ({ value, current, label, icon, onSelect }: {
  value: 'light' | 'dark'; current: string; label: string; icon: string; onSelect: () => void;
}) => (
  <button
    onClick={onSelect}
    className={cn(
      'flex flex-1 flex-col items-center gap-1.5 rounded-xl border py-3 text-sm font-medium transition-all',
      current === value
        ? 'border-primary-400 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 dark:border-primary-600'
        : 'border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700',
    )}
  >
    <span className="text-xl">{icon}</span>
    {label}
  </button>
);

// Language card
const LangCard = ({ value, current, label, sub, onSelect }: {
  value: 'en' | 'hi'; current: string; label: string; sub: string; onSelect: () => void;
}) => (
  <button
    onClick={onSelect}
    className={cn(
      'flex flex-1 flex-col items-start gap-1 rounded-xl border p-4 text-left transition-all',
      current === value
        ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/30 dark:border-primary-600'
        : 'border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700',
    )}
  >
    <p className={cn(
      'text-sm font-semibold',
      current === value ? 'text-primary-700 dark:text-primary-300' : 'text-slate-800 dark:text-slate-200',
    )}>{label}</p>
    <p className="text-xs text-slate-500 dark:text-slate-400">{sub}</p>
    {current === value && (
      <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-primary-600 dark:text-primary-400">
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
        Active
      </span>
    )}
  </button>
);

// ─── Page ─────────────────────────────────────────────────────────────────────

export const SettingsPage = () => {
  const { isHindi, language, setLanguage } = useLanguage();
  const { theme, setTheme } = useThemeStore();
  const { logout } = useAuthStore();
  const navigate = useNavigate();

  // Notification prefs — local state only (no backend yet)
  const [notifs, setNotifs] = useState({
    moodReminders:    true,
    weeklyReport:     true,
    crisisAlerts:     true,
    productUpdates:   false,
    emailDigest:      false,
  });

  // Privacy prefs — local state only
  const [privacy, setPrivacy] = useState({
    anonymousAnalytics: true,
    dataRetention90:    false,
  });

  const toggleNotif = (key: keyof typeof notifs) =>
    setNotifs((p) => ({ ...p, [key]: !p[key] }));

  const togglePrivacy = (key: keyof typeof privacy) =>
    setPrivacy((p) => ({ ...p, [key]: !p[key] }));

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN);
  };

  const l = isHindi;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {l ? 'सेटिंग्स' : 'Settings'}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {l ? 'अपनी प्राथमिकताएं और गोपनीयता प्रबंधित करें' : 'Manage your preferences and privacy'}
        </p>
      </div>

      {/* Appearance */}
      <SectionCard
        title={l ? 'थीम' : 'Appearance'}
        description={l ? 'लाइट या डार्क मोड चुनें' : 'Choose light or dark mode'}
      >
        <div className="flex gap-3">
          <ThemePill value="light" current={theme} label={l ? 'लाइट' : 'Light'} icon="☀️" onSelect={() => setTheme('light')} />
          <ThemePill value="dark"  current={theme} label={l ? 'डार्क' : 'Dark'}  icon="🌙" onSelect={() => setTheme('dark')}  />
        </div>
      </SectionCard>

      {/* Language */}
      <SectionCard
        title={l ? 'भाषा' : 'Language'}
        description={l ? 'एप्लिकेशन की भाषा चुनें' : 'Choose your application language'}
      >
        <div className="flex gap-3">
          <LangCard value="en" current={language} label="English"      sub="English interface"       onSelect={() => setLanguage('en')} />
          <LangCard value="hi" current={language} label="हिंदी"        sub="हिंदी इंटरफेस"           onSelect={() => setLanguage('hi')} />
        </div>
      </SectionCard>

      {/* Notifications */}
      <SectionCard
        title={l ? 'सूचनाएं' : 'Notifications'}
        description={l ? 'अपनी सूचना प्राथमिकताएं प्रबंधित करें' : 'Control which notifications you receive'}
      >
        <SettingRow label={l ? 'मूड रिमाइंडर' : 'Mood Reminders'} description={l ? 'दैनिक मूड चेक-इन रिमाइंडर' : 'Daily reminders to log your mood'}>
          <Toggle checked={notifs.moodReminders}  onChange={() => toggleNotif('moodReminders')}  label="Mood reminders" />
        </SettingRow>
        <SettingRow label={l ? 'साप्ताहिक रिपोर्ट' : 'Weekly Report'} description={l ? 'आपकी साप्ताहिक वेलनेस सारांश' : 'Your weekly wellness summary email'}>
          <Toggle checked={notifs.weeklyReport}   onChange={() => toggleNotif('weeklyReport')}   label="Weekly report" />
        </SettingRow>
        <SettingRow label={l ? 'संकट अलर्ट' : 'Crisis Alerts'} description={l ? 'जरूरत पड़ने पर आपातकालीन संसाधन' : 'Emergency resources when needed'}>
          <Toggle checked={notifs.crisisAlerts}   onChange={() => toggleNotif('crisisAlerts')}   label="Crisis alerts" />
        </SettingRow>
        <SettingRow label={l ? 'उत्पाद अपडेट' : 'Product Updates'} description={l ? 'नई सुविधाओं के बारे में सूचनाएं' : 'News about new features and improvements'}>
          <Toggle checked={notifs.productUpdates} onChange={() => toggleNotif('productUpdates')} label="Product updates" />
        </SettingRow>
        <SettingRow label={l ? 'ईमेल डाइजेस्ट' : 'Email Digest'} description={l ? 'साप्ताहिक ईमेल सारांश' : 'Weekly email summary of your activity'}>
          <Toggle checked={notifs.emailDigest}    onChange={() => toggleNotif('emailDigest')}    label="Email digest" />
        </SettingRow>
      </SectionCard>

      {/* Privacy */}
      <SectionCard
        title={l ? 'गोपनीयता' : 'Privacy'}
        description={l ? 'अपना डेटा और गोपनीयता नियंत्रित करें' : 'Control your data and privacy settings'}
      >
        <SettingRow label={l ? 'अज्ञात एनालिटिक्स' : 'Anonymous Analytics'} description={l ? 'उत्पाद सुधार के लिए अज्ञात उपयोग डेटा साझा करें' : 'Share anonymised usage data to help improve the product'}>
          <Toggle checked={privacy.anonymousAnalytics} onChange={() => togglePrivacy('anonymousAnalytics')} label="Anonymous analytics" />
        </SettingRow>
        <SettingRow label={l ? '90 दिन डेटा रिटेंशन' : '90-Day Data Retention'} description={l ? '90 दिनों के बाद पुराना डेटा स्वतः हटाएं' : 'Automatically delete data older than 90 days'}>
          <Toggle checked={privacy.dataRetention90} onChange={() => togglePrivacy('dataRetention90')} label="90-day retention" />
        </SettingRow>
        <div className="pt-3">
          <button className="text-sm font-medium text-red-600 dark:text-red-400 hover:underline">
            {l ? 'सभी डेटा हटाएं' : 'Delete all my data'}
          </button>
          <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
            {l ? 'यह क्रिया अपरिवर्तनीय है।' : 'This action is irreversible.'}
          </p>
        </div>
      </SectionCard>

      {/* Account */}
      <SectionCard title={l ? 'खाता' : 'Account'}>
        <div className="flex flex-col gap-3">
          <button
            onClick={() => navigate(ROUTES.PROFILE)}
            className={cn(
              'flex w-full items-center justify-between rounded-xl border',
              'border-slate-200 dark:border-slate-700 px-4 py-3',
              'text-sm font-medium text-slate-700 dark:text-slate-200',
              'hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors',
            )}
          >
            <span>{l ? 'प्रोफ़ाइल संपादित करें' : 'Edit Profile'}</span>
            <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <button
            onClick={() => { void handleLogout(); }}
            className={cn(
              'flex w-full items-center justify-between rounded-xl border',
              'border-red-200 dark:border-red-800/50 px-4 py-3',
              'text-sm font-medium text-red-600 dark:text-red-400',
              'hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors',
            )}
          >
            <span>{l ? 'लॉग आउट' : 'Log Out'}</span>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </SectionCard>

    </div>
  );
};
