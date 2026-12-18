import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Inbox } from 'lucide-react';
import { motion, MotionConfig, useScroll } from 'motion/react';
import { useJobsQuery } from '../features/jobs/hooks/useJobsQuery';
import { JobCard } from '../features/jobs/components/JobCard';
import { useAuth } from '../features/auth/hooks/useAuth';
import { Intro } from '../features/landing/components/Intro';
import { Hero } from '../features/landing/components/Hero';
import { About } from '../features/landing/components/About';
import { Steps } from '../features/landing/components/Steps';
import { Product } from '../features/landing/components/Product';
import { Fields } from '../features/landing/components/Fields';
import { GoogleReviews } from '../features/landing/components/GoogleReviews';
import { Reveal } from '../features/landing/components/Reveal';
import { RisingText } from '../features/landing/components/RisingText';
import { Tilt } from '../features/landing/components/Tilt';
import { useSmoothScroll } from '../features/landing/useSmoothScroll';

export const HomePage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const { data: featuredData, isLoading, isError } = useJobsQuery({
    page: 1,
    pageSize: 3,
    status: 'Published',
    sort: '-publishedAt',
  });
  const { scrollYProgress } = useScroll();
  useSmoothScroll();

  const featuredJobs = featuredData?.data || [];
  const isRecruiter = user?.roles?.some((r) => r === 'Recruiter' || r === 'Admin' || r === 'HiringManager');
  const accountLink = isAuthenticated
    ? { to: isRecruiter ? '/recruiter/dashboard' : '/candidate/applications', label: 'Go to dashboard' }
    : { to: '/register', label: 'Create free account' };

  return (
    <MotionConfig reducedMotion="user">
      <Intro />
      <motion.div
        aria-hidden="true"
        style={{ scaleX: scrollYProgress }}
        className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-ember-500"
      />
      <Hero secondary={accountLink} openRoles={featuredData?.pagination?.totalCount} />
      <About />
      <Steps />
      <Product />
      <Fields />

      <section className="bg-mist-100 py-24 sm:py-36">
        <div className="mx-auto max-w-[92rem] px-4 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <h2 className="title">
              <RisingText text="Fresh openings" />
            </h2>
            <Link to="/jobs" className="group btn self-start bg-action text-on-action hover:bg-ember-500 hover:text-brand-950 sm:self-auto">
              See all jobs
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="mt-12">
            {isLoading ? (
              <div role="status" aria-label="Loading jobs" className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="space-y-4 rounded-[2rem] bg-surface p-7 motion-safe:animate-pulse">
                    <div className="h-6 w-3/4 rounded-full bg-mist-200" />
                    <div className="h-4 w-1/2 rounded-full bg-mist-200" />
                    <div className="h-24 rounded-2xl bg-mist-100" />
                  </div>
                ))}
              </div>
            ) : featuredJobs.length === 0 ? (
              <div className="rounded-[2rem] bg-surface px-6 py-16 text-center">
                <Inbox className="mx-auto mb-4 h-10 w-10 text-ember-700" />
                <p className="font-display text-2xl font-medium">
                  {isError ? 'The jobs could not be loaded right now.' : 'No open roles at the moment.'}
                </p>
                <p className="mt-2 text-lg text-ink-600">
                  {isError ? 'Please try again in a minute.' : 'New jobs appear here as soon as they are published.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredJobs.map((job, i) => (
                  <Reveal key={job.id} delay={i * 0.1} className="grid grid-cols-1">
                    <Tilt className="grid grid-cols-1 rounded-[2rem]">
                      <JobCard job={job} />
                    </Tilt>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <GoogleReviews />
    </MotionConfig>
  );
};
