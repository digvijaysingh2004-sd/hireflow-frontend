import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Briefcase, Calendar, CheckCircle, Plus, Video } from 'lucide-react';
import { dashboardApi } from '../api/dashboardApi';
import { applicationsApi } from '../../applications/api/applicationsApi';
import { interviewsApi } from '../../interviews/api/interviewsApi';
import { isPending } from '../../interviews/types';
import { useAuth } from '../../auth/hooks/useAuth';
import { useCandidates } from '../../auth/hooks/useUserProfiles';
import { SilkVideo } from '../../landing/components/SilkVideo';
import { Avatar } from '../../../components/ui/Avatar';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { DateTile } from '../../../components/ui/DateTile';
import { PageHeader } from '../../../components/ui/PageHeader';
import { getErrorMessage } from '../../../lib/apiError';
import { readable } from '../../../lib/labels';
import { safeHttpUrl } from '../../../lib/url';

const STAGES = ['Submitted', 'UnderReview', 'Shortlisted', 'InterviewScheduled', 'Offered', 'Hired', 'Rejected', 'Withdrawn'];
const EASE = [0.16, 1, 0.3, 1] as const;

const greeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
};

interface SectionProps {
  title: string;
  to: string;
  linkLabel: string;
  children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({ title, to, linkLabel, children }) => (
  <section className="min-w-0 p-5 panel sm:p-7">
    <div className="mb-5 flex items-center justify-between gap-4">
      <h2 className="text-2xl font-medium tracking-tight">{title}</h2>
      <Link
        to={to}
        aria-label={linkLabel}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mist-100 transition-colors hover:bg-brand-950 hover:text-white"
      >
        <ArrowUpRight className="h-5 w-5" />
      </Link>
    </div>
    {children}
  </section>
);

const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="rounded-2xl bg-mist-100 px-5 py-8 text-center text-brand-500">{children}</p>
);

const Rows: React.FC = () => (
  <div className="space-y-3" role="status" aria-label="Loading">
    {[0, 1, 2].map((i) => (
      <div key={i} className="h-14 rounded-2xl bg-mist-100 motion-safe:animate-pulse" />
    ))}
  </div>
);

export const RecruiterDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { data: summary, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: () => dashboardApi.getDashboardSummary(),
  });
  const latest = useQuery({
    queryKey: ['recruiter-applications', 'latest'],
    queryFn: () => applicationsApi.getStaffApplications(undefined, { page: 1, pageSize: 5 }),
  });
  // The API has no date filter and returns the furthest date first, so the next ones are picked here
  const planned = useQuery({
    queryKey: ['recruiter-interviews', 'planned'],
    queryFn: () => interviewsApi.getInterviews({ page: 1, pageSize: 100 }),
  });

  const applications = latest.data?.data || [];
  const interviews = (planned.data?.data || [])
    .filter((item) => isPending(item.status) && new Date(item.endsAtUtc) >= new Date())
    .sort((a, b) => new Date(a.startsAtUtc).getTime() - new Date(b.startsAtUtc).getTime())
    .slice(0, 5);
  const getCandidate = useCandidates([...applications, ...interviews]);

  const show = (n?: number) => (isLoading ? '…' : n ?? '–');
  const stages = STAGES.map((stage) => ({ stage, count: summary?.applicationsByStatus?.[stage] ?? 0 }));
  const highest = Math.max(1, ...stages.map((s) => s.count));
  const total = stages.reduce((sum, s) => sum + s.count, 0);

  const stats = [
    { label: 'Active jobs', count: summary?.activeJobs, icon: Briefcase, to: '/recruiter/jobs', style: 'panel' },
    { label: 'Interviews planned', count: summary?.scheduledInterviews, icon: Calendar, to: '/recruiter/interviews', style: 'panel' },
    {
      label: 'People hired',
      count: summary?.hiredCandidates,
      icon: CheckCircle,
      to: '/recruiter/applications',
      style: 'rounded-[1.75rem] bg-brand-950 text-white',
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title={`${greeting()}${user?.firstName ? `, ${user.firstName}` : ''}`}
        text={new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
      >
        <Link to="/recruiter/jobs" className="group btn bg-brand-950 pl-6 pr-1.5 text-white">
          Post a job
          <span className="ml-1 grid h-10 w-10 place-items-center rounded-full bg-ember-500 text-brand-950 transition-transform duration-300 group-hover:rotate-90">
            <Plus className="h-5 w-5" />
          </span>
        </Link>
      </PageHeader>

      {isError && (
        <div className="flex items-center justify-between gap-3 rounded-3xl bg-red-50 p-5" role="alert">
          <p className="font-medium text-red-700">{getErrorMessage(error, 'Failed to load dashboard metrics.')}</p>
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-[1.7fr_1fr_1fr_1fr]">
        <div className="relative min-h-60 overflow-hidden rounded-[1.75rem] bg-ember-500 p-3 sm:col-span-3 xl:col-span-1">
          <SilkVideo />
          <div className="relative flex h-full w-full max-w-72 flex-col justify-between rounded-[1.35rem] p-5 glass">
            <div>
              <p className="text-lg">Applications</p>
              <p className="mt-2 font-display text-7xl font-medium leading-none tracking-[-0.05em]">{show(summary?.newApplications)}</p>
            </div>
            <Link to="/recruiter/applications" className="group mt-4 inline-flex min-h-11 items-center gap-2 font-semibold">
              {summary ? `${summary.pendingReviews} waiting for review` : 'Review applicants'}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {stats.map(({ label, count, icon: Icon, to, style }, i) => (
          <motion.div
            key={label}
            className="grid"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 + i * 0.08, ease: EASE }}
          >
            <Link
              to={to}
              className={`flex items-center gap-5 p-5 transition-transform duration-500 hover:-translate-y-1 sm:flex-col sm:items-start sm:justify-between sm:p-6 ${style}`}
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-ember-500 text-brand-950">
                <Icon className="h-5 w-5" />
              </span>
              <span className="flex flex-1 items-center justify-between gap-4 sm:flex-none sm:flex-col-reverse sm:items-start sm:gap-2">
                <span className="text-lg leading-tight opacity-75">{label}</span>
                <span className="font-display text-5xl font-medium leading-none tracking-[-0.04em] sm:text-6xl">{show(count)}</span>
              </span>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <Section title="Applications by stage" to="/recruiter/applications" linkLabel="Open applicants">
          {isLoading ? (
            <Rows />
          ) : total === 0 ? (
            <Note>The stages fill up with the first application.</Note>
          ) : (
            <ul>
              {stages.map(({ stage, count }, i) => (
                <li
                  key={stage}
                  title={`${readable(stage)}: ${count} of ${total} applications`}
                  className="grid grid-cols-[8.75rem_1fr_2rem] items-center gap-3 rounded-xl py-2.5 hover:bg-mist-50 sm:grid-cols-[11rem_1fr_3rem]"
                >
                  <span className="text-[15px]">{readable(stage)}</span>
                  <motion.span
                    className="block h-4 origin-left rounded-r bg-brand-950"
                    style={{ width: `${(count / highest) * 100}%` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.9, delay: 0.2 + i * 0.06, ease: EASE }}
                  />
                  <span className="text-right font-semibold tabular-nums">{count}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Next interviews" to="/recruiter/interviews" linkLabel="Open interviews">
          {planned.isLoading ? (
            <Rows />
          ) : planned.isError ? (
            <Note>The interviews could not be loaded.</Note>
          ) : interviews.length === 0 ? (
            <Note>No interviews are planned.</Note>
          ) : (
            <ul className="space-y-4">
              {interviews.map((item) => {
                const start = new Date(item.startsAtUtc);
                const href = safeHttpUrl(item.meetingUrl);
                const { name } = getCandidate(item);
                return (
                  <li key={item.id} className="flex items-center gap-4">
                    <DateTile date={start} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{name}</span>
                      <span className="block truncate text-[15px] text-brand-500">
                        {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}, {item.jobTitle}
                      </span>
                    </span>
                    {href && (
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Join the meeting with ${name}`}
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mist-100 transition-colors hover:bg-brand-950 hover:text-white"
                      >
                        <Video className="h-5 w-5" />
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Section>
      </div>

      <Section title="Latest applications" to="/recruiter/applications" linkLabel="Open all applications">
        {latest.isLoading ? (
          <Rows />
        ) : latest.isError ? (
          <Note>The applications could not be loaded.</Note>
        ) : applications.length === 0 ? (
          <Note>No one has applied yet.</Note>
        ) : (
          <ul className="divide-y divide-mist-200">
            {applications.map((app) => {
              const { name } = getCandidate(app);
              return (
                <li key={app.id} className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
                  <Avatar name={name} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{name}</span>
                    <span className="block truncate text-[15px] text-brand-500">{app.jobTitle}</span>
                  </span>
                  <span className="hidden text-[15px] text-brand-500 sm:block">{new Date(app.appliedAtUtc).toLocaleDateString()}</span>
                  <span className="sm:w-48 sm:text-right">
                    <Badge status={app.status} />
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Section>
    </div>
  );
};
