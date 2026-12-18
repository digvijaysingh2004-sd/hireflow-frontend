import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { interviewsApi } from '../api/interviewsApi';
import { DateTile } from '../../../components/ui/DateTile';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Pagination } from '../../../components/ui/Pagination';
import { getErrorMessage } from '../../../lib/apiError';
import { safeHttpUrl } from '../../../lib/url';
import { Calendar, Video, Clock, ExternalLink } from 'lucide-react';
import { InterviewStatus, isPending } from '../types';

export const CandidateInterviewsPage: React.FC = () => {
  const [filter, setFilter] = useState<'UPCOMING' | 'ALL'>('UPCOMING');

  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['my-interviews', page],
    queryFn: () => interviewsApi.getMyInterviews({ page, pageSize: 50 }),
  });

  const interviews = data?.data || [];

  const now = new Date();
  const displayedInterviews = interviews.filter((item) => {
    if (filter === 'UPCOMING') {
      return isPending(item.status) && new Date(item.endsAtUtc) >= now;
    }
    return true;
  });

  const getStatusVariant = (status: InterviewStatus) => {
    switch (status) {
      case 'Scheduled':
        return 'primary';
      case 'Completed':
        return 'success';
      case 'Cancelled':
        return 'danger';
      case 'Rescheduled':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="My interviews" text="Your interview times and meeting links.">
        <div className="flex rounded-full bg-white p-1">
          <button
            onClick={() => setFilter('UPCOMING')}
            className={`min-h-10 rounded-full px-5 text-[15px] font-medium transition-all cursor-pointer ${
              filter === 'UPCOMING'
                ? 'bg-brand-950 text-white'
                : 'text-brand-600 hover:text-brand-950'
            }`}
          >
            Upcoming
          </button>
          <button
            onClick={() => setFilter('ALL')}
            className={`min-h-10 rounded-full px-5 text-[15px] font-medium transition-all cursor-pointer ${
              filter === 'ALL'
                ? 'bg-brand-950 text-white'
                : 'text-brand-600 hover:text-brand-950'
            }`}
          >
            All Interviews
          </button>
        </div>
      </PageHeader>

      {isLoading ? (
        <div className="p-12 panel text-center space-y-3">
          <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-[15px] text-brand-500 font-medium">Loading interview schedule...</p>
        </div>
      ) : isError ? (
        <div className="bg-red-50 p-6 rounded-2xl border border-red-200 text-center space-y-3">
          <p className="text-red-700 text-[15px] font-medium">
            {getErrorMessage(error, 'Failed to load interviews schedule.')}
          </p>
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : displayedInterviews.length === 0 ? (
        <div className="p-12 panel text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-mist-100 flex items-center justify-center mx-auto text-brand-500">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-medium text-brand-950">
              {filter === 'UPCOMING' ? 'No upcoming interviews scheduled' : 'No interviews on record'}
            </h3>
            <p className="text-[15px] text-brand-500 mt-1 max-w-md mx-auto">
              {filter === 'UPCOMING'
                ? 'When a recruiter schedules an interview with you, it will appear here with video meeting access.'
                : 'You have not participated in any scheduled interviews yet.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedInterviews.map((interview) => {
            const startDate = new Date(interview.startsAtUtc);
            const endDate = new Date(interview.endsAtUtc);
            const meetingHref = safeHttpUrl(interview.meetingUrl);

            return (
              <div
                key={interview.id}
                className="p-6 panel space-y-4 hover:border-brand-200 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-mist-200">
                  <div className="flex flex-wrap items-center gap-4">
                    <DateTile date={startDate} />
                    <h3 className="text-2xl font-medium tracking-tight">
                      {interview.jobTitle}
                    </h3>
                    <Badge variant={getStatusVariant(interview.status)} size="sm">
                      {interview.status}
                    </Badge>
                  </div>
                  <span className="text-[15px] font-medium text-brand-500">{interview.companyName}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-[15px]">
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-brand-600 mt-0.5 shrink-0" />
                    <div>
                      <span className="text-brand-500 font-medium block">Date & Time</span>
                      <span className="font-medium text-brand-950">
                        {startDate.toLocaleDateString(undefined, {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      <span className="block text-brand-500 font-normal">
                        {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                        {endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  {meetingHref && (
                    <div className="flex items-start gap-2.5 sm:col-span-2 lg:col-span-1">
                      <Video className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                      <div className="flex-1">
                        <span className="text-brand-500 font-medium block">Meeting Access</span>
                        <a
                          href={meetingHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-medium hover:underline mt-0.5"
                        >
                          <span>Join Video Session</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                {interview.notes && (
                  <div className="p-3 bg-mist-100 rounded-2xl border border-transparent text-[15px] text-brand-700">
                    <span className="font-medium text-brand-950 block mb-0.5">Meeting Notes / Agenda:</span>
                    <p>{interview.notes}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!isLoading && !isError && (
        <Pagination
          page={page}
          totalPages={data?.pagination?.totalPages ?? 1}
          onPageChange={setPage}
        />
      )}
    </div>
  );
};
