import React, { useEffect } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { useAuth } from '../features/auth/hooks/useAuth';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';

export const PublicLayout: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const isHome = pathname === '/';

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) {
      // Jobs that load later push the section down, so it is followed until the visitor takes over
      const follow = new ResizeObserver(() => target.scrollIntoView());
      follow.observe(document.body);
      const stop = () => follow.disconnect();
      const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
      events.forEach((name) => window.addEventListener(name, stop, { once: true, passive: true }));
      const timer = window.setTimeout(stop, 8000);
      return () => {
        stop();
        window.clearTimeout(timer);
        events.forEach((name) => window.removeEventListener(name, stop));
      };
    }
    if (!hash && navigationType !== 'POP') {
      // The landing page is long: a link followed from its end must open at the top of the next page.
      // Back and forward (POP) keep the position restored by the browser.
      document.documentElement.scrollTop = 0;
    }
    // `key` changes on every click, so following the same section link twice works too
  }, [pathname, hash, key, navigationType]);

  const isRecruiterOrAdmin = user?.roles?.some((r) => r === 'Recruiter' || r === 'Admin' || r === 'HiringManager');
  const dashboardPath = isRecruiterOrAdmin ? '/recruiter/dashboard' : '/candidate/applications';

  return (
    <div className="flex min-h-screen flex-col selection:bg-ember-500 selection:text-brand-950">
      <SiteHeader isAuthenticated={isAuthenticated} dashboardPath={dashboardPath} onSignOut={logout} />
      {/* The landing page draws its own full-width sections, also behind the floating header */}
      <main className={isHome ? 'flex-1' : 'mx-auto w-full max-w-[92rem] flex-1 px-4 pb-20 pt-24 sm:px-8 sm:pt-28'}>
        <Outlet />
      </main>
      <SiteFooter
        large={isHome}
        action={isAuthenticated ? { to: dashboardPath, label: 'Go to dashboard' } : { to: '/register', label: 'Create free account' }}
      />
    </div>
  );
};
