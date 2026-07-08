// ─── App Layout ───────────────────────────────────────────────────────────────
// The authenticated shell: sidebar (desktop) + mobile drawer + navbar + content.
// All protected pages render inside this layout via <Outlet />.

import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { MobileNav } from './MobileNav';
import { ROUTES } from '@/utils/constants';
import { useTranslation } from 'react-i18next';

// Maps routes to their translated page title key
const PAGE_TITLES: Record<string, string> = {
  [ROUTES.DASHBOARD]:       'nav.dashboard',
  [ROUTES.CHAT]:            'nav.chat',
  [ROUTES.MOOD]:            'nav.mood',
  [ROUTES.RECOMMENDATIONS]: 'nav.recommendations',
  [ROUTES.PROFILE]:         'nav.profile',
  [ROUTES.ANALYTICS]:       'nav.analytics',
  [ROUTES.WELLNESS]:        'nav.wellness',
  [ROUTES.SETTINGS]:        'nav.settings',
  [ROUTES.HELP]:            'nav.help',
};

export const AppLayout = () => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { pathname } = useLocation();
  const { t } = useTranslation('common');

  // Find the best matching title (handles /chat/:sessionId → /chat)
  const matchedKey = Object.keys(PAGE_TITLES).find((route) =>
    pathname === route || pathname.startsWith(route + '/'),
  );
  const pageTitle = matchedKey ? t(PAGE_TITLES[matchedKey] ?? '') : undefined;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Mobile Navigation Drawer */}
      <MobileNav
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />

      {/* Main content area — offset by sidebar width on desktop */}
      <div className="lg:pl-60">
        <Navbar
          title={pageTitle}
          onMenuClick={() => setMobileNavOpen(true)}
        />

        {/* Page content */}
        <main id="main-content" className="p-4 sm:p-6 dark:text-slate-100">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
