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
    <div className="frame min-h-screen selection:bg-ember-500 selection:text-brand-950">
      <SiteHeader isAuthenticated={isAuthenticated} dashboardPath={dashboardPath} onSignOut={logout} />
      {/* Each section of the landing page is a box of its own; other pages sit in one box */}
      <main className={isHome ? 'flex flex-1 flex-col gap-(--gap) [&>section]:box' : 'box flex-1 bg-mist-50'}>
        {isHome ? (
          <Outlet />
        ) : (
          <div className="mx-auto w-full max-w-[92rem] px-4 pb-20 pt-24 sm:px-8 sm:pt-28">
            <Outlet />
          </div>
        )}
      </main>
      <SiteFooter
        large={isHome}
        action={isAuthenticated ? { to: dashboardPath, label: 'Go to dashboard' } : { to: '/register', label: 'Create free account' }}
      />
      {/* Room for the bar of icons at the bottom of the screen on phones */}
      <div aria-hidden="true" className="h-16 shrink-0 lg:hidden" />
    </div>
  );
};
