import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Logo } from '../components/ui/Logo';
import { ThemeToggle } from '../components/ui/ThemeToggle';

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/jobs', label: 'Find jobs' },
  { to: '/#how-it-works', label: 'How it works' },
  { to: '/#reviews', label: 'Reviews' },
];

interface SiteHeaderProps {
  isAuthenticated: boolean;
  dashboardPath: string;
  onSignOut: () => void;
}

/** A floating glass bar that always stays at the top of the page. */
export const SiteHeader: React.FC<SiteHeaderProps> = ({ isAuthenticated, dashboardPath, onSignOut }) => {
  const { pathname, hash } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => setMenuOpen(false), [pathname, hash]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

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
        <div className="pointer-events-auto relative mx-auto flex h-16 max-w-[88rem] items-center justify-between rounded-full pl-4 pr-2 glass-bar">
          <Link to="/" aria-label="HireFlow home">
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

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <button
              type="button"
              className="relative z-10 grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-action"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span aria-hidden="true" className="relative h-3 w-5">
                <span className={`absolute left-0 h-0.5 w-5 rounded bg-on-action transition-all duration-300 ${menuOpen ? 'top-[5px] rotate-45' : 'top-0'}`} />
                <span className={`absolute left-0 h-0.5 w-5 rounded bg-on-action transition-all duration-300 ${menuOpen ? 'top-[5px] -rotate-45' : 'top-[10px]'}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            aria-label="Mobile"
            className="fixed inset-0 z-30 flex flex-col justify-between overflow-y-auto bg-mist-100 px-5 pb-6 pt-28 lg:hidden"
            initial={{ clipPath: 'circle(0% at calc(100% - 44px) 44px)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 44px) 44px)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 44px) 44px)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <div
              aria-hidden="true"
              className="absolute -right-1/3 bottom-0 h-[90vw] w-[90vw] rounded-full bg-[radial-gradient(circle,rgb(255_122_26/0.45),transparent_66%)]"
            />
            <ul className="relative">
              {NAV.map((item, i) => (
                <motion.li
                  key={item.to}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.07, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    className="block py-2.5 font-display text-5xl font-medium tracking-[-0.04em]"
                  >
                    {item.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="relative mt-8 grid grid-cols-2 gap-2">
              {isAuthenticated ? (
                <button type="button" onClick={onSignOut} className="btn px-3 glass">
                  Sign out
                </button>
              ) : (
                <Link to="/login" className="btn px-3 glass">
                  Sign in
                </Link>
              )}
              <Link to={account.to} className="btn bg-action px-3 text-on-action">
                {account.label}
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};
