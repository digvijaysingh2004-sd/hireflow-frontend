import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness, House, ListChecks, Star, UserRound } from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import { Logo } from '../components/ui/Logo';
import { ThemeToggle } from '../components/ui/ThemeToggle';

const NAV = [
  { to: '/', label: 'Home', short: 'Home', icon: House },
  { to: '/jobs', label: 'Find jobs', short: 'Jobs', icon: BriefcaseBusiness },
  { to: '/#how-it-works', label: 'How it works', short: 'Steps', icon: ListChecks },
  { to: '/#reviews', label: 'Reviews', short: 'Reviews', icon: Star },
];

interface SiteHeaderProps {
  isAuthenticated: boolean;
  dashboardPath: string;
  onSignOut: () => void;
}

/**
 * A floating glass bar that always stays at the top of the page. On phones only the logo (left) and the
 * theme button (right) stay up here, each on its own glass; the links live in the bar of icons below.
 */
export const SiteHeader: React.FC<SiteHeaderProps> = ({ isAuthenticated, dashboardPath, onSignOut }) => {
  const { pathname, hash } = useLocation();
  const [hovered, setHovered] = useState<string | null>(null);

  const active = NAV.find((item) => item.to === pathname + hash)?.to ?? (pathname.startsWith('/jobs') ? '/jobs' : null);
  const marked = hovered ?? active;
  const account = isAuthenticated
    ? { to: dashboardPath, label: 'Dashboard' }
    : { to: '/register', label: 'Get started' };

  return (
    <MotionConfig reducedMotion="user">
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        {/* What scrolls under the bar softens before it reaches the edge of the screen */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-28 backdrop-blur-md [mask-image:linear-gradient(black_35%,transparent)]" />
        <div className="relative mx-auto flex h-16 max-w-[88rem] items-center justify-between rounded-full lg:pointer-events-auto lg:pl-4 lg:pr-2 lg:glass-bar">
          <Link
            to="/"
            aria-label="HireFlow home"
            className="pointer-events-auto rounded-full max-lg:p-1.5 max-lg:pr-4 max-lg:glass-nav"
          >
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden font-medium lg:flex" onMouseLeave={() => setHovered(null)}>
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active === item.to ? 'page' : undefined}
                onMouseEnter={() => setHovered(item.to)}
                className="relative px-5 py-2.5"
              >
                {marked === item.to && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-surface shadow-sm"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-1 lg:flex">
            <ThemeToggle />
            {isAuthenticated ? (
              <button type="button" onClick={onSignOut} className="min-h-11 cursor-pointer px-5 font-medium hover:text-ember-700">
                Sign out
              </button>
            ) : (
              <Link to="/login" className="inline-flex min-h-11 items-center px-5 font-medium hover:text-ember-700">
                Sign in
              </Link>
            )}
            <Link to={account.to} className="group btn min-h-12 bg-action pl-6 pr-1.5 text-on-action">
              {account.label}
              <span className="ml-1 grid h-9 w-9 place-items-center rounded-full bg-ember-500 text-brand-950 transition-transform duration-300 group-hover:-rotate-45">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>

          <div className="pointer-events-auto lg:hidden">
            <ThemeToggle className="h-12! w-12! glass-nav hover:bg-white/20 dark:hover:bg-white/10" />
          </div>
        </div>
      </header>

      {/* On phones, what scrolls under the bar of icons softens too */}
      <div
        aria-hidden="true"
        className="edge-blur bottom-0 h-32 bg-linear-to-t from-mist-200/40 to-transparent [mask-image:linear-gradient(transparent,black_55%)] lg:hidden dark:from-mist-200/50"
      />
      <BottomNav active={active} isAuthenticated={isAuthenticated} dashboardPath={dashboardPath} pathname={pathname} />
    </MotionConfig>
  );
};

/** The bar of icons at the bottom of the screen on phones and small tablets, on frosted glass. */
const BottomNav: React.FC<{
  active: string | null;
  isAuthenticated: boolean;
  dashboardPath: string;
  pathname: string;
}> = ({ active, isAuthenticated, dashboardPath, pathname }) => {
  const accountItem = isAuthenticated
    ? { to: dashboardPath, short: 'Account', label: 'Dashboard', icon: UserRound }
    : { to: '/login', short: 'Sign in', label: 'Sign in', icon: UserRound };
  const accountActive = ['/login', '/register'].includes(pathname);
  const items = [...NAV, accountItem];
  const [hovered, setHovered] = useState<string | null>(null);
  const current = items.find((item) => (item.to === accountItem.to ? accountActive : active === item.to))?.to ?? null;
  const marked = hovered ?? current;

  return (
    <nav
      aria-label="Phone"
      onMouseLeave={() => setHovered(null)}
      className="fixed inset-x-0 bottom-[calc(var(--gap)+0.25rem+env(safe-area-inset-bottom))] z-40 mx-auto flex w-[calc(100%-2*var(--gap)-1rem)] max-w-md justify-between rounded-full p-1.5 lg:hidden glass-nav"
    >
      {items.map((item) => {
        const on = item.to === accountItem.to ? accountActive : active === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            aria-label={item.label}
            aria-current={on ? 'page' : undefined}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(item.to)}
            className="relative flex min-h-13 flex-1 flex-col items-center justify-center gap-0.5 rounded-full"
          >
            {marked === item.to && (
              <motion.span
                layoutId="bottom-nav"
                className="absolute inset-0 rounded-full bg-white/25 dark:bg-white/10"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <item.icon className={`relative h-5 w-5 ${on ? 'text-ember-700 dark:text-ember-400' : 'text-ink-800'}`} strokeWidth={on ? 2.2 : 1.8} />
            <span className={`relative text-[10.5px] font-medium ${on ? 'text-ink-950' : 'text-ink-800'}`}>{item.short}</span>
          </Link>
        );
      })}
    </nav>
  );
};
