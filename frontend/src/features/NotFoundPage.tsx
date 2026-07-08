// ─── 404 Not Found Page ───────────────────────────────────────────────────────

import { Link } from 'react-router-dom';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui';
import { ROUTES } from '@/utils/constants';

export const NotFoundPage = () => {
  const { isHindi } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-8 text-center">
      {/* Illustration */}
      <div className="mb-6 text-7xl" aria-hidden="true">🌫️</div>

      <h1 className="mb-2 text-6xl font-bold text-primary-500">404</h1>

      <h2 className="mb-2 text-xl font-semibold text-slate-900">
        {isHindi ? 'पेज नहीं मिला' : 'Page not found'}
      </h2>

      <p className="mb-8 max-w-sm text-sm text-slate-500">
        {isHindi
          ? 'आप जिस पेज को ढूंढ रहे हैं वह मौजूद नहीं है या हटा दिया गया है।'
          : "The page you're looking for doesn't exist or has been moved."}
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link to={ROUTES.DASHBOARD}>
          <Button variant="primary">
            {isHindi ? 'डैशबोर्ड पर जाएं' : 'Go to Dashboard'}
          </Button>
        </Link>
        <Link to={ROUTES.HOME}>
          <Button variant="secondary">
            {isHindi ? 'होम पेज' : 'Home Page'}
          </Button>
        </Link>
      </div>
    </div>
  );
};
