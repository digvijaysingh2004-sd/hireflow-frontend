import React, { useState } from 'react';
import { Inbox, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '../../../lib/apiError';
import { useJobsQuery } from '../hooks/useJobsQuery';
import { JobFilterParams } from '../types';
import { SilkVideo } from '../../landing/components/SilkVideo';
import { JobCard } from '../components/JobCard';
import { JobSearchFilterBar } from '../components/JobSearchFilterBar';

export const JobsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState<JobFilterParams>({
    search: searchParams.get('search') || undefined,
    page: 1,
    pageSize: 12,
    status: 'Published',
    sort: '-publishedAt',
  });

  const { data, isLoading, isError, error } = useJobsQuery(filters);

  const jobs = data?.data || [];
  const pagination = data?.pagination || { page: 1, pageSize: 12, totalCount: 0, totalPages: 1 };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-[2rem] bg-ember-500 px-6 py-14 sm:px-12 sm:py-20">
        <SilkVideo />
        <div className="relative max-w-xl rounded-3xl p-6 glass sm:p-8">
          <h1 className="text-4xl font-medium leading-none tracking-[-0.035em] sm:text-6xl">Find your next role</h1>
          <p className="mt-4 text-lg leading-snug">Search open jobs, apply online and follow every status change.</p>
        </div>
      </div>

      <JobSearchFilterBar filters={filters} onFilterChange={setFilters} />

      {isError && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
          {getErrorMessage(error, 'Failed to load job listings. Please try again.')}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, idx) => (
            <div
              key={idx}
              className="bg-surface rounded-xl border border-mist-200 p-6 space-y-4 animate-pulse"
            >
              <div className="h-5 bg-mist-200 rounded w-3/4" />
              <div className="h-4 bg-mist-100 rounded w-1/2" />
              <div className="h-16 bg-mist-100 rounded" />
              <div className="h-8 bg-mist-100 rounded w-full" />
            </div>
          ))}
        </div>
      ) : isError ? null : jobs.length === 0 ? (
        <div className="bg-surface border border-mist-200 rounded-xl p-12 text-center text-ink-500">
          <Inbox className="w-12 h-12 mx-auto mb-3 text-ink-400" />
          <h3 className="text-lg font-bold text-ink-950 mb-1">No Jobs Found</h3>
          <p className="text-sm text-ink-500 max-w-sm mx-auto">
            We couldn't find any job postings matching your current search parameters. Try adjusting your filters.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-xs text-ink-500 font-medium">
            <span>
              Showing <strong className="text-ink-950">{jobs.length}</strong> of{' '}
              <strong className="text-ink-950">{pagination.totalCount}</strong> published positions
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 pt-6">
              <button
                onClick={() => setFilters({ ...filters, page: pagination.page - 1 })}
                disabled={pagination.page <= 1}
                className="px-3 py-2 rounded-lg border border-mist-300 bg-surface text-xs font-semibold text-ink-700 hover:bg-mist-100 disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              <span className="text-xs text-ink-600 font-semibold px-3">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <button
                onClick={() => setFilters({ ...filters, page: pagination.page + 1 })}
                disabled={pagination.page >= pagination.totalPages}
                className="px-3 py-2 rounded-lg border border-mist-300 bg-surface text-xs font-semibold text-ink-700 hover:bg-mist-100 disabled:opacity-40 cursor-pointer flex items-center gap-1"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
