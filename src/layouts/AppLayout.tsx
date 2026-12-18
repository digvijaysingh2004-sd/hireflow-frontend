import React, { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Briefcase, FileText, Calendar, UserCheck, Users, LayoutGrid, Shield, LogOut, Menu, X, House, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useAuth } from '../features/auth/hooks/useAuth';
import { Avatar } from '../components/ui/Avatar';
import { Logo } from '../components/ui/Logo';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { readable } from '../lib/labels';

/** Frame of all signed-in pages: a floating onyx sidebar, or a top bar with a menu on small screens. */
export const AppLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    document.documentElement.scrollTop = 0;
  }, [pathname]);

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

  const isStaff = user?.roles?.some((r) => r === 'Recruiter' || r === 'Admin' || r === 'HiringManager');
  const isAdmin = user?.roles?.includes('Admin');
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email || 'Account';

  const navItems = isStaff
    ? [
        { label: 'Dashboard', path: '/recruiter/dashboard', icon: LayoutGrid },
        { label: 'Jobs', path: '/recruiter/jobs', icon: Briefcase },
        { label: 'Applicants', path: '/recruiter/applications', icon: UserCheck },
        { label: 'Interviews', path: '/recruiter/interviews', icon: Calendar },
        ...(isAdmin
          ? [
              { label: 'Users', path: '/admin/users', icon: Users },
              { label: 'Audit log', path: '/admin/audit-logs', icon: Shield },
            ]
          : []),
      ]
    : [
        { label: 'My applications', path: '/candidate/applications', icon: FileText },
        { label: 'My interviews', path: '/candidate/interviews', icon: Calendar },
        { label: 'Find jobs', path: '/jobs', icon: Briefcase },
      ];

  const links = (place: string) =>
    navItems.map(({ label, path, icon: Icon }) => {
      const active = pathname === path || pathname.startsWith(`${path}/`);
      return (
        <Link
          key={path}
          to={path}
          aria-current={active ? 'page' : undefined}
          className={`relative flex min-h-12 items-center gap-3.5 rounded-full px-5 font-medium transition-colors ${
            active ? 'text-brand-950' : 'text-fog-300 hover:text-white'
          }`}
        >
          {active && (
            <motion.span
              layoutId={`app-nav-${place}`}
              className="absolute inset-0 rounded-full bg-white"
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
            />
          )}
          <Icon className="relative h-5 w-5 shrink-0" />
          <span className="relative">{label}</span>
        </Link>
      );
    });

  const home = (
    <Link
      to="/"
      className="group relative mb-3 flex min-h-12 items-center gap-3.5 rounded-full border border-white/15 px-5 font-medium text-white transition-colors hover:bg-white hover:text-brand-950"
    >
      <House className="h-5 w-5 shrink-0" />
      <span className="flex-1">Back to home</span>
      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </Link>
  );

  const account = (
    <div className="relative rounded-3xl bg-white/8 p-2.5">
      <div className="flex items-center gap-3">
        <Avatar name={name} className="bg-ember-500 text-brand-950" />
        <span className="min-w-0">
          <span className="block truncate font-medium text-white">{name}</span>
          <span className="block truncate text-sm text-fog-300">{user?.roles?.map(readable).join(', ')}</span>
        </span>
      </div>
      <div className="mt-2.5 flex gap-2">
        <button
          type="button"
          onClick={logout}
          className="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-white/8 font-medium text-white transition-colors hover:bg-white hover:text-brand-950"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
        <ThemeToggle className="bg-white/8 text-white hover:bg-white hover:text-brand-950" />
      </div>
    </div>
  );

  const glow = (
    <div
      aria-hidden="true"
      className="absolute -bottom-32 -left-24 h-96 w-96 animate-drift rounded-full bg-[radial-gradient(circle,rgb(255_122_26/0.42),transparent_66%)]"
    />
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-svh overflow-clip bg-mist-100 selection:bg-ember-500 lg:flex">
        <div
          aria-hidden="true"
          className="absolute -right-60 -top-72 h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(circle,rgb(255_154_69/0.28),transparent_66%)]"
        />

        <aside className="sticky top-0 hidden h-svh w-72 shrink-0 p-3 pr-0 lg:block">
          <div className="relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-onyx p-4">
            {glow}
            <Link to="/" aria-label="HireFlow home" className="relative px-2 pb-8 pt-2">
              <Logo light />
            </Link>
            <nav aria-label="Main" className="relative flex-1 space-y-1 overflow-y-auto">
              {links('side')}
            </nav>
            {home}
            {account}
          </div>
        </aside>

        <div className="sticky top-0 z-40 p-3 lg:hidden">
          <div className="flex h-16 items-center justify-between rounded-full pl-4 pr-2 glass-bar">
            <Link to="/" aria-label="HireFlow home">
              <Logo />
            </Link>
            <button
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-action text-on-action"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-x-3 bottom-3 top-[5.5rem] z-30 flex flex-col overflow-hidden rounded-[2rem] bg-onyx p-4 lg:hidden"
            >
              {glow}
              <nav aria-label="Mobile" className="relative flex-1 space-y-1 overflow-y-auto text-lg">
                {links('menu')}
              </nav>
              {home}
              {account}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Only the opacity is animated: a transform here would trap the fixed dialogs of the pages */}
        <main className="relative min-w-0 flex-1 px-4 pb-12 pt-4 sm:px-8 lg:pt-10">
          <motion.div
            key={pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-[86rem]"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </MotionConfig>
  );
};
