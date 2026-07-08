// ─── Wellness Page — Journal + Tips ──────────────────────────────────────────

import { useEffect, useState, useMemo } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useMoodStore } from '@/store/moodStore';
import { useLanguage } from '@/hooks/useLanguage';
import { useToast } from '@/components/ui';
import { Spinner, ConfirmModal } from '@/components/ui';
import { cn } from '@/utils/cn';
import { formatRelativeTime } from '@/utils/formatters';
import type { JournalEntry } from '@/types';

// ─── Wellness Tips ────────────────────────────────────────────────────────────

const TIPS_EN = [
  { icon: '💧', tip: 'Drink at least 8 glasses of water today to stay hydrated and energised.' },
  { icon: '🚶', tip: 'Take a 10-minute walk outside. Fresh air and movement reduce cortisol.' },
  { icon: '🫁', tip: 'Practice box breathing: inhale 4s, hold 4s, exhale 4s, hold 4s. Repeat 4 times.' },
  { icon: '😴', tip: 'Aim for 7–9 hours of sleep. A consistent bedtime improves mood and focus.' },
  { icon: '📵', tip: 'Take a 30-minute break from screens. Let your eyes and mind rest.' },
  { icon: '🙏', tip: 'Write down 3 things you are grateful for. Gratitude rewires the brain.' },
  { icon: '🧘', tip: 'Try a 5-minute body scan meditation to release tension from head to toe.' },
  { icon: '🤝', tip: 'Reach out to a friend or family member. Social connection boosts wellbeing.' },
  { icon: '🌿', tip: 'Spend time in nature — even a park bench counts. Nature reduces anxiety.' },
  { icon: '🎵', tip: 'Listen to music that lifts your mood. Music directly affects brain chemistry.' },
];

const TIPS_HI = [
  { icon: '💧', tip: 'आज कम से कम 8 गिलास पानी पिएं। हाइड्रेशन ऊर्जा और मूड दोनों सुधारता है।' },
  { icon: '🚶', tip: '10 मिनट बाहर टहलें। ताजी हवा और चलना तनाव कम करता है।' },
  { icon: '🫁', tip: 'बॉक्स ब्रीदिंग करें: 4 सेकंड सांस लें, 4 रोकें, 4 छोड़ें, 4 रोकें।' },
  { icon: '😴', tip: '7-9 घंटे की नींद लें। नियमित सोने का समय मूड और एकाग्रता सुधारता है।' },
  { icon: '📵', tip: '30 मिनट स्क्रीन से दूर रहें। अपनी आँखों और मन को आराम दें।' },
  { icon: '🙏', tip: '3 चीजें लिखें जिनके लिए आप आभारी हैं। कृतज्ञता मस्तिष्क को बदलती है।' },
  { icon: '🧘', tip: '5 मिनट बॉडी स्कैन मेडिटेशन करें। सिर से पैर तक तनाव छोड़ें।' },
  { icon: '🤝', tip: 'किसी मित्र या परिवार से बात करें। सामाजिक संबंध मानसिक स्वास्थ्य के लिए जरूरी है।' },
  { icon: '🌿', tip: 'प्रकृति में समय बिताएं — पार्क में बैठना भी काफी है। यह चिंता कम करता है।' },
  { icon: '🎵', tip: 'अपना पसंदीदा संगीत सुनें। संगीत सीधे मस्तिष्क की रसायन विज्ञान को प्रभावित करता है।' },
];

const DailyTip = () => {
  const { isHindi } = useLanguage();
  const tip = useMemo(() => {
    const doy = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86_400_000);
    const tips = isHindi ? TIPS_HI : TIPS_EN;
    return tips[doy % tips.length]!;
  }, [isHindi]);

  return (
    <div className={cn(
      'relative overflow-hidden rounded-2xl p-5',
      'bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20',
      'border border-emerald-100 dark:border-emerald-800/40',
    )}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">🌱</span>
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
          {isHindi ? 'आज का वेलनेस सुझाव' : 'Wellness Tip of the Day'}
        </p>
      </div>
      <p className="text-2xl mb-2">{tip.icon}</p>
      <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{tip.tip}</p>
    </div>
  );
};

// ─── Journal Editor ───────────────────────────────────────────────────────────

interface EditorProps {
  entry?: JournalEntry;
  onSave: (title: string, content: string) => Promise<void>;
  onCancel: () => void;
  isSaving: boolean;
  isHindi: boolean;
}

const JournalEditor = ({ entry, onSave, onCancel, isSaving, isHindi }: EditorProps) => {
  const [title, setTitle] = useState(entry?.title ?? '');
  const [content, setContent] = useState(entry?.content ?? '');

  const canSave = title.trim().length > 0 && content.trim().length > 0;

  return (
    <div className="card space-y-4 animate-fade-in">
      <h3 className="font-semibold text-slate-900 dark:text-white">
        {entry ? (isHindi ? 'एंट्री संपादित करें' : 'Edit Entry') : (isHindi ? 'नई एंट्री' : 'New Entry')}
      </h3>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={isHindi ? 'शीर्षक...' : 'Title...'}
        className={cn(
          'w-full rounded-xl border border-slate-200 dark:border-slate-700',
          'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100',
          'placeholder:text-slate-400 text-sm px-3.5 py-2.5 outline-none',
          'focus:border-primary-400 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/40',
        )}
      />
      <textarea
        rows={8}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={isHindi ? 'आज के विचार लिखें...' : 'Write your thoughts for today...'}
        className={cn(
          'w-full rounded-xl border border-slate-200 dark:border-slate-700',
          'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100',
          'placeholder:text-slate-400 text-sm px-3.5 py-2.5 resize-none outline-none',
          'focus:border-primary-400 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/40',
        )}
      />
      <div className="flex gap-3 justify-end">
        <button
          onClick={onCancel}
          className="h-9 px-4 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          {isHindi ? 'रद्द करें' : 'Cancel'}
        </button>
        <button
          onClick={() => void onSave(title.trim(), content.trim())}
          disabled={!canSave || isSaving}
          className={cn(
            'h-9 px-4 rounded-xl text-sm font-medium text-white transition-colors',
            canSave && !isSaving
              ? 'bg-primary-500 hover:bg-primary-600'
              : 'bg-primary-300 cursor-not-allowed',
          )}
        >
          {isSaving ? (isHindi ? 'सेव हो रहा है...' : 'Saving...') : (isHindi ? 'सेव करें' : 'Save')}
        </button>
      </div>
    </div>
  );
};

// ─── Journal Entry Card ───────────────────────────────────────────────────────

const EntryCard = ({ entry, onEdit, onDelete }: {
  entry: JournalEntry;
  onEdit: () => void;
  onDelete: () => void;
  isHindi: boolean;
}) => (
  <div className="card group">
    <div className="flex items-start justify-between gap-3 mb-2">
      <h4 className="font-semibold text-slate-900 dark:text-white text-sm line-clamp-1">{entry.title}</h4>
      <div className="hidden group-hover:flex items-center gap-1 shrink-0">
        <button
          onClick={onEdit}
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          aria-label="Edit"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          onClick={onDelete}
          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-colors"
          aria-label="Delete"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">{entry.content}</p>
    <p className="mt-3 text-[10px] text-slate-400 dark:text-slate-500">{formatRelativeTime(entry.createdAt)}</p>
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────

export const WellnessPage = () => {
  const { user } = useAuthStore();
  const { journalEntries, isLoading, isSaving, loadJournal, saveJournalEntry, deleteJournalEntry } = useMoodStore();
  const { isHindi } = useLanguage();
  const { success, error } = useToast();

  const [showEditor, setShowEditor] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | undefined>();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const userId = user?.id ?? '';

  useEffect(() => {
    if (userId) void loadJournal(userId);
  }, [userId, loadJournal]);

  const handleSave = async (title: string, content: string) => {
    try {
      await saveJournalEntry(userId, title, content, editingEntry?.id);
      success(
        isHindi ? 'एंट्री सेव हो गई!' : 'Entry saved!',
        isHindi ? 'आपकी जर्नल एंट्री सफलतापूर्वक सेव हुई।' : 'Your journal entry has been saved.',
      );
      setShowEditor(false);
      setEditingEntry(undefined);
    } catch {
      error(isHindi ? 'सेव नहीं हो सका' : 'Could not save entry');
    }
  };

  const handleDelete = async (id: string) => {
    await deleteJournalEntry(id);
    setDeletingId(null);
    success(isHindi ? 'एंट्री हटाई गई' : 'Entry deleted');
  };

  const handleEdit = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setShowEditor(true);
  };

  const handleCancel = () => {
    setShowEditor(false);
    setEditingEntry(undefined);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {isHindi ? 'वेलनेस जर्नल' : 'Wellness Journal'}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isHindi ? 'अपने विचार और भावनाएं लिखें' : 'Write your daily reflections and thoughts'}
          </p>
        </div>
        {!showEditor && (
          <button
            onClick={() => { setEditingEntry(undefined); setShowEditor(true); }}
            className="flex items-center gap-1.5 h-9 px-4 rounded-xl text-sm font-medium bg-primary-500 hover:bg-primary-600 text-white transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {isHindi ? 'नई एंट्री' : 'New Entry'}
          </button>
        )}
      </div>

      {/* Daily tip */}
      <DailyTip />

      {/* Editor */}
      {showEditor && (
        <JournalEditor
          entry={editingEntry}
          onSave={handleSave}
          onCancel={handleCancel}
          isSaving={isSaving}
          isHindi={isHindi}
        />
      )}

      {/* Journal entries */}
      <div>
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">
          {isHindi ? 'पिछली एंट्री' : 'Past Entries'}
          {journalEntries.length > 0 && (
            <span className="ml-2 text-xs font-normal text-slate-400">({journalEntries.length})</span>
          )}
        </h3>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner size="md" className="text-primary-400" />
          </div>
        ) : journalEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center card">
            <span className="text-5xl mb-4">📓</span>
            <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">
              {isHindi ? 'अभी तक कोई एंट्री नहीं' : 'No entries yet'}
            </h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
              {isHindi
                ? 'अपनी पहली जर्नल एंट्री लिखें और अपने विचारों को व्यवस्थित करें।'
                : 'Write your first journal entry to start organising your thoughts.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {journalEntries.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                onEdit={() => handleEdit(entry)}
                onDelete={() => setDeletingId(entry.id)}
                isHindi={isHindi}
              />
            ))}
          </div>
        )}
      </div>

      {/* Delete confirm */}
      <ConfirmModal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={() => deletingId && void handleDelete(deletingId)}
        title={isHindi ? 'एंट्री हटाएं?' : 'Delete Entry?'}
        message={isHindi
          ? 'यह एंट्री स्थायी रूप से हटा दी जाएगी।'
          : 'This entry will be permanently deleted.'}
        confirmLabel={isHindi ? 'हटाएं' : 'Delete'}
        cancelLabel={isHindi ? 'रद्द करें' : 'Cancel'}
      />
    </div>
  );
};
