// ─── Profile Page ─────────────────────────────────────────────────────────────
// Displays and edits: avatar, display name, email, auth provider, joined date,
// theme preference, language preference. Saves to Firestore via updateProfileApi.

import { useState, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  updateProfile as updateFirebaseProfile,
} from 'firebase/auth';
import { firebaseAuth } from '@/lib/firebase';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { useLanguage } from '@/hooks/useLanguage';
import { useToast } from '@/components/ui';
import { updateProfileApi } from '@/lib/api/users.api';
import { uploadImageToCloudinary } from '@/lib/api/cloudinary.api';
import { Avatar, Button, FormField, Input, Badge } from '@/components/ui';
import { cn } from '@/utils/cn';
import { QUERY_KEYS } from '@/utils/constants';

interface ProfileFormValues {
  fullName: string;
  languagePreference: 'en' | 'hi';
  timezone: string;
}

interface PasswordFormValues {
  currentPassword: string;
  newPassword: string;
}

// ─── Auth provider label ──────────────────────────────────────────────────────
const getProviderLabel = (): string => {
  if (!firebaseAuth) return 'Unknown';
  const providers = firebaseAuth.currentUser?.providerData ?? [];
  if (providers.some((p) => p.providerId === 'google.com'))   return 'Google';
  if (providers.some((p) => p.providerId === 'phone'))        return 'Phone';
  if (providers.some((p) => p.providerId === 'password'))     return 'Email / Password';
  return 'Unknown';
};

// ─── Section card wrapper ─────────────────────────────────────────────────────
const SectionCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className={cn(
    'rounded-2xl border p-6',
    'bg-white dark:bg-slate-800/60',
    'border-slate-100 dark:border-slate-700/60',
  )}>
    <h3 className="mb-5 font-semibold text-slate-900 dark:text-white">{title}</h3>
    {children}
  </div>
);

// ─── Avatar upload section ────────────────────────────────────────────────────
const AvatarUpload = ({
  onUploaded,
  onRemove,
}: {
  onUploaded: (url: string) => void;
  onRemove: () => void;
}) => {
  const { user } = useAuthStore();
  const { isHindi } = useLanguage();
  const { error: toastError, success: toastSuccess } = useToast();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      try {
        // Create preview
        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);

        // Upload to Cloudinary
        setUploading(true);
        setProgress(0);
        const secureUrl = await uploadImageToCloudinary(file, (prog) => {
          setProgress(prog.percentage);
        });

        toastSuccess(isHindi ? 'फ़ोटो अपलोड हो गई' : 'Photo uploaded');
        setUploading(false);
        setProgress(0);
        onUploaded(secureUrl);
      } catch (err) {
        setUploading(false);
        setProgress(0);
        setPreviewUrl(null);
        const message = err instanceof Error ? err.message : 'Upload failed';
        toastError(message);
      }
    },
    [isHindi, toastError, toastSuccess, onUploaded],
  );

  const handleRemove = useCallback(() => {
    setPreviewUrl(null);
    onRemove();
  }, [onRemove]);

  const displayUrl = previewUrl ?? user?.avatarUrl;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <Avatar src={displayUrl} name={user?.fullName ?? 'User'} size="2xl" />
      <div className="flex flex-col items-center sm:items-start gap-2">
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            isLoading={uploading}
            loadingText={`${progress}%`}
            onClick={() => inputRef.current?.click()}
            leftIcon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            }
          >
            {isHindi ? 'फ़ोटो बदलें' : 'Change Photo'}
          </Button>
          {displayUrl && (
            <Button
              variant="secondary"
              size="sm"
              isLoading={uploading}
              onClick={handleRemove}
              leftIcon={
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              }
            >
              {isHindi ? 'हटाएं' : 'Remove'}
            </Button>
          )}
        </div>
        <p className="text-[11px] text-slate-400 dark:text-slate-500">
          {isHindi ? 'JPG, PNG या WebP · अधिकतम 5 MB' : 'JPG, PNG or WebP · Max 5 MB'}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="hidden"
          onChange={(e) => { if (e.target.files?.[0]) void handleFile(e.target.files[0]); }}
        />
      </div>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export const ProfilePage = () => {
  const { t } = useTranslation('common');
  const { isHindi, setLanguage } = useLanguage();
  const { user, setUser } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const { success, error } = useToast();
  const queryClient = useQueryClient();
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [pendingAvatarUrl, setPendingAvatarUrl] = useState<string | null>(user?.avatarUrl ?? null);

  const profileMutation = useMutation({
    mutationFn: async (values: ProfileFormValues & { avatarUrl?: string | null }) => {
      // Update Firebase Auth profile (display name and photo URL)
      if (firebaseAuth?.currentUser) {
        await updateFirebaseProfile(firebaseAuth.currentUser, {
          displayName: values.fullName,
          photoURL: values.avatarUrl ?? null,
        });
      }
      // Update Firestore via backend API
      return updateProfileApi(values);
    },
    onSuccess: (updated) => {
      setUser(updated);
      setLanguage(updated.languagePreference as 'en' | 'hi');
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.user });
      success(isHindi ? 'प्रोफ़ाइल अपडेट हो गई' : 'Profile updated successfully');
      setPendingAvatarUrl(null);
    },
    onError: (err) => {
      console.error('Profile update error:', err);
      const errMsg = err instanceof Error ? err.message : (isHindi ? 'अपडेट नहीं हो सका' : 'Failed to update profile');
      error(errMsg);
    },
  });

  const passwordMutation = useMutation({
    mutationFn: async (values: PasswordFormValues) => {
      if (!firebaseAuth) throw new Error('Firebase auth not initialized');
      const fbUser = firebaseAuth.currentUser;
      if (!fbUser?.email) throw new Error('Not authenticated');
      const cred = EmailAuthProvider.credential(fbUser.email, values.currentPassword);
      await reauthenticateWithCredential(fbUser, cred);
      await updatePassword(fbUser, values.newPassword);
    },
    onSuccess: () => {
      success(
        isHindi ? 'पासवर्ड बदल गया' : 'Password changed',
        isHindi ? 'पासवर्ड सफलतापूर्वक अपडेट हुआ' : 'Password updated successfully',
      );
      passwordForm.reset();
    },
    onError: () => error(isHindi ? 'पासवर्ड गलत है' : 'Current password is incorrect'),
  });

  const profileForm = useForm<ProfileFormValues>({
    defaultValues: {
      fullName:           user?.fullName ?? '',
      languagePreference: (user?.languagePreference as 'en' | 'hi') ?? 'en',
      timezone:           user?.timezone ?? 'Asia/Kolkata',
    },
  });

  const passwordForm = useForm<PasswordFormValues>({
    defaultValues: { currentPassword: '', newPassword: '' },
  });

  const handleProfileSubmit = profileForm.handleSubmit((values) => {
    profileMutation.mutate({
      ...values,
      avatarUrl: pendingAvatarUrl,
    });
  });

  const handleRemovePhoto = useCallback(() => {
    setPendingAvatarUrl(null);
  }, []);

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(isHindi ? 'hi-IN' : 'en-IN', {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : '—';

  const provider = getProviderLabel();

  const selectClass = cn(
    'w-full rounded-xl border border-slate-200 dark:border-slate-600',
    'bg-white dark:bg-slate-700',
    'px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100',
    'focus:border-primary-400 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/40 outline-none',
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">

      {/* ── Page header ── */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {isHindi ? 'प्रोफ़ाइल' : 'Profile'}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {isHindi
            ? 'अपनी जानकारी और प्राथमिकताएं प्रबंधित करें'
            : 'Manage your account information and preferences'}
        </p>
      </div>

      {/* ── Account overview ── */}
      <SectionCard title={isHindi ? 'खाता अवलोकन' : 'Account Overview'}>
        <AvatarUpload onUploaded={setPendingAvatarUrl} onRemove={handleRemovePhoto} />

        {pendingAvatarUrl !== undefined && (
          <p className="mt-3 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            {isHindi ? 'परिवर्तन सहेजें' : 'Save changes below'}
          </p>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2 border-t border-slate-100 dark:border-slate-700 pt-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
              {isHindi ? 'ईमेल' : 'Email'}
            </p>
            <p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-200 break-all">
              {user?.email ?? '—'}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
              {isHindi ? 'लॉगिन प्रदाता' : 'Auth Provider'}
            </p>
            <div className="mt-0.5">
              <Badge variant="info">{provider}</Badge>
            </div>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
              {isHindi ? 'भूमिका' : 'Role'}
            </p>
            <div className="mt-0.5">
              <Badge variant="primary">
                {user?.role === 'admin' ? (isHindi ? 'व्यवस्थापक' : 'Admin') : (isHindi ? 'उपयोगकर्ता' : 'User')}
              </Badge>
            </div>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
              {isHindi ? 'शामिल हुए' : 'Joined'}
            </p>
            <p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-200">{joinedDate}</p>
          </div>
        </div>
      </SectionCard>

      {/* ── Edit profile form ── */}
      <SectionCard title={isHindi ? 'जानकारी संपादित करें' : 'Edit Information'}>
        <form
          onSubmit={(e) => { void handleProfileSubmit(e); }}
          noValidate
          className="flex flex-col gap-5"
        >
          <FormField
            id="fullName"
            label={isHindi ? 'पूरा नाम' : 'Display Name'}
            error={profileForm.formState.errors.fullName?.message}
            required
          >
            <Input
              id="fullName"
              type="text"
              error={!!profileForm.formState.errors.fullName}
              {...profileForm.register('fullName', {
                required: isHindi ? 'नाम आवश्यक है' : 'Name is required',
                minLength: { value: 2, message: isHindi ? 'न्यूनतम 2 अक्षर' : 'Minimum 2 characters' },
              })}
            />
          </FormField>

          <FormField id="language" label={isHindi ? 'पसंदीदा भाषा' : 'Preferred Language'}>
            <select id="language" className={selectClass} {...profileForm.register('languagePreference')}>
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
            </select>
          </FormField>

          <FormField id="timezone" label={isHindi ? 'समय क्षेत्र' : 'Timezone'}>
            <select id="timezone" className={selectClass} {...profileForm.register('timezone')}>
              <option value="Asia/Kolkata">India (IST, UTC+5:30)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">US Eastern (ET)</option>
              <option value="America/Los_Angeles">US Pacific (PT)</option>
              <option value="Europe/London">UK (GMT/BST)</option>
              <option value="Europe/Paris">Central Europe (CET)</option>
              <option value="Asia/Dubai">Gulf (GST, UTC+4)</option>
              <option value="Asia/Singapore">Singapore (SGT, UTC+8)</option>
            </select>
          </FormField>

          {/* Theme preference */}
          <div>
            <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              {isHindi ? 'थीम' : 'Theme'}
            </p>
            <div className="flex gap-3">
              {(['light', 'dark'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTheme(t)}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-medium transition-all',
                    theme === t
                      ? 'border-primary-400 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 dark:border-primary-600'
                      : 'border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700',
                  )}
                >
                  {t === 'light' ? '☀️' : '🌙'}
                  {t === 'light'
                    ? (isHindi ? 'लाइट' : 'Light')
                    : (isHindi ? 'डार्क' : 'Dark')}
                </button>
              ))}
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            fullWidth
            isLoading={profileMutation.isPending}
            loadingText={isHindi ? 'सहेजा जा रहा है...' : 'Saving...'}
          >
            {t('actions.save')}
          </Button>
        </form>
      </SectionCard>

      {/* ── Change password (email/password provider only) ── */}
      {provider === 'Email / Password' && (
        <SectionCard title={isHindi ? 'पासवर्ड बदलें' : 'Change Password'}>
          <form
            onSubmit={(e) => { void passwordForm.handleSubmit((v) => passwordMutation.mutate(v))(e); }}
            noValidate
            className="flex flex-col gap-5"
          >
            <FormField
              id="currentPassword"
              label={isHindi ? 'वर्तमान पासवर्ड' : 'Current Password'}
              error={passwordForm.formState.errors.currentPassword?.message}
              required
            >
              <Input
                id="currentPassword"
                type={showCurrentPwd ? 'text' : 'password'}
                autoComplete="current-password"
                error={!!passwordForm.formState.errors.currentPassword}
                rightAdornment={
                  <button type="button" onClick={() => setShowCurrentPwd((s) => !s)} aria-label="Toggle visibility">
                    <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                }
                {...passwordForm.register('currentPassword', { required: isHindi ? 'आवश्यक' : 'Required' })}
              />
            </FormField>

            <FormField
              id="newPassword"
              label={isHindi ? 'नया पাসवर्ड' : 'New Password'}
              error={passwordForm.formState.errors.newPassword?.message}
              helperText={isHindi ? 'कम से कम 8 अक्षर, एक बड़ा अक्षर और एक नंबर' : 'At least 8 chars with uppercase, lowercase, and a number'}
              required
            >
              <Input
                id="newPassword"
                type={showNewPwd ? 'text' : 'password'}
                autoComplete="new-password"
                error={!!passwordForm.formState.errors.newPassword}
                rightAdornment={
                  <button type="button" onClick={() => setShowNewPwd((s) => !s)} aria-label="Toggle visibility">
                    <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                }
                {...passwordForm.register('newPassword', {
                  required: isHindi ? 'आवश्यक' : 'Required',
                  minLength: { value: 8, message: isHindi ? 'न्यूनतम 8 अक्षर' : 'Minimum 8 characters' },
                  pattern: {
                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
                    message: isHindi
                      ? 'बड़ा, छोटा अक्षर और नंबर होना चाहिए'
                      : 'Must include uppercase, lowercase, and a number',
                  },
                })}
              />
            </FormField>

            <Button
              type="submit"
              variant="secondary"
              fullWidth
              isLoading={passwordMutation.isPending}
              loadingText={isHindi ? 'बदला जा रहा है...' : 'Changing...'}
            >
              {isHindi ? 'पासवर्ड बदलें' : 'Change Password'}
            </Button>
          </form>
        </SectionCard>
      )}
    </div>
  );
};
