// ─── Recommendations Page ─────────────────────────────────────────────────────
// Phase 1: Structural placeholder.
// Phase 4 will wire up the recommendations API and category filtering.

import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/hooks/useLanguage';
import { PageWrapper, EmptyState } from '@/components/layout';
import { Badge } from '@/components/ui';
import { cn } from '@/utils/cn';
import { RECOMMENDATION_CATEGORY_CONFIG } from '@/utils/constants';
import { ROUTES } from '@/utils/constants';
import { useNavigate } from 'react-router-dom';

// Category filter pill
const CategoryPill = ({ label, icon, active }: { label: string; icon: string; active?: boolean }) => (
  <button
    disabled
    className={cn(
      'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium',
      'transition-colors cursor-not-allowed',
      active
        ? 'border-primary-300 bg-primary-50 text-primary-700'
        : 'border-slate-200 text-slate-500 bg-white',
    )}
  >
    <span aria-hidden="true">{icon}</span>
    {label}
  </button>
);

export const RecommendationsPage = () => {
  const { t } = useTranslation('recommendations');
  const { isHindi } = useLanguage();
  const navigate = useNavigate();

  return (
    <PageWrapper
      heading={t('title')}
      subheading={t('subtitle')}
      constrained
      action={
        <Badge variant="default">
          {isHindi ? 'चरण 4 में' : 'Phase 4'}
        </Badge>
      }
    >
      {/* Category filters */}
      <div className="mb-6 flex flex-wrap gap-2">
        <CategoryPill label={isHindi ? 'सभी' : 'All'} icon="✨" active />
        {Object.entries(RECOMMENDATION_CATEGORY_CONFIG).map(([key, cfg]) => (
          <CategoryPill
            key={key}
            label={isHindi ? cfg.labelHi : cfg.label}
            icon={cfg.icon}
          />
        ))}
      </div>

      {/* Empty state */}
      <div className="card">
        <EmptyState
          emoji="💡"
          title={t('empty.title')}
          subtitle={t('empty.subtitle')}
          action={{
            label: isHindi ? 'मूड ट्रैक करें' : 'Track your mood',
            onClick: () => navigate(ROUTES.MOOD),
          }}
        />
      </div>

      {/* Coming soon notice */}
      <div className={cn(
        'mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4',
        'flex items-start gap-3',
      )}>
        <span className="text-xl shrink-0" aria-hidden="true">🚧</span>
        <div>
          <p className="text-sm font-medium text-amber-800">
            {isHindi ? 'जल्द आ रहा है' : 'Coming in Phase 4'}
          </p>
          <p className="mt-0.5 text-xs text-amber-700">
            {isHindi
              ? 'AI-जनरेटेड और नियम-आधारित wellness सुझाव आपके मूड ट्रेंड के आधार पर मिलेंगे।'
              : 'AI-generated and rule-based wellness recommendations based on your mood trends and chat patterns.'}
          </p>
        </div>
      </div>
    </PageWrapper>
  );
};
