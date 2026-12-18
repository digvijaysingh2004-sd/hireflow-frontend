import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { interviewsApi } from '../api/interviewsApi';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { DataTable, Column } from '../../../components/ui/DataTable';
import { useToast } from '../../../components/ui/ToastContext';
import { getErrorMessage } from '../../../lib/apiError';
import { safeHttpUrl } from '../../../lib/url';
import { useCandidates } from '../../auth/hooks/useUserProfiles';
import { Video, CheckCircle2, XCircle, Search, ExternalLink } from 'lucide-react';
import { Interview, InterviewStatus, isPending } from '../types';

export const RecruiterInterviewsPage: React.FC = () => {
  const { addToast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['recruiter-interviews', statusFilter, page],
    queryFn: () =>
      interviewsApi.getInterviews({
        status: statusFilter !== 'ALL' ? (statusFilter as InterviewStatus) : undefined,
        page,
        pageSize: 20,
      }),
  });

  const interviews = data?.data || [];

  const getCandidate = useCandidates(interviews);

  const filteredInterviews = interviews.filter((item) => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    const { name, email } = getCandidate(item);
    return [item.jobTitle, item.companyName, name, email].some((text) =>
      text?.toLowerCase().includes(term)
    );
  });

  const runUpdate = async (update: () => Promise<unknown>, successMessage: string) => {
    try {
      await update();
      addToast(successMessage, 'success');
      queryClient.invalidateQueries();
    } catch (err: unknown) {
      addToast(getErrorMessage(err, 'Failed to update interview'), 'error');
    }
  };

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

  const columns: Column<Interview>[] = [
    {
      header: 'Job',
      accessor: (item) => (
        <div>
          <span className="font-medium text-brand-950 text-[15px] block">{item.jobTitle}</span>
          <span className="text-[15px] text-brand-500">{item.companyName}</span>
        </div>
      ),
    },
    {
      header: 'Candidate',
      accessor: (item) => {
        const { name, email } = getCandidate(item);
        return (
          <div className="text-[15px]">
            <span className="font-medium text-brand-950 block">{name}</span>
            {email && email !== name && <span className="text-brand-500">{email}</span>}
          </div>
        );
      },
    },
    {
      header: 'Date & Time',
      accessor: (item) => {
        const start = new Date(item.startsAtUtc);
        const end = new Date(item.endsAtUtc);
        return (
          <div className="text-[15px] space-y-0.5">
            <span className="font-medium text-brand-950 block">
              {start.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            <span className="text-brand-500 block">
              {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
              {end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        );
      },
    },
    {
      header: 'Meeting Link',
      accessor: (item) => (
        <div>
          {safeHttpUrl(item.meetingUrl) ? (
            <a
              href={safeHttpUrl(item.meetingUrl)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[15px] font-medium text-emerald-600 hover:underline"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Join Meeting</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <span className="text-[15px] text-brand-500 italic">No link</span>
          )}
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: (item) => (
        <Badge variant={getStatusVariant(item.status)} size="sm">
          {item.status}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      accessor: (item) => (
        <div className="flex flex-wrap items-center xl:justify-end gap-1.5 xl:flex-nowrap">
          {isPending(item.status) && (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="text-emerald-600 hover:bg-emerald-50"
                leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                onClick={() =>
                  runUpdate(
                    () => interviewsApi.updateInterviewStatus(item.id, 'Completed'),
                    'Interview marked as completed'
                  )
                }
              >
                Mark Complete
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="text-red-600 hover:bg-red-50"
                leftIcon={<XCircle className="w-3.5 h-3.5" />}
                onClick={() =>
                  runUpdate(() => interviewsApi.cancelInterview(item.id), 'Interview cancelled')
                }
              >
                Cancel
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Interviews" text="Every interview with its time, meeting link and status." />

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full md:w-96">
          <Input
            placeholder="Filter this page by job or candidate..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-brand-500" />}
          />
        </div>

        <div className="w-full md:w-56">
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { label: 'All Interview Statuses', value: 'ALL' },
              { label: 'Scheduled', value: 'Scheduled' },
              { label: 'Completed', value: 'Completed' },
              { label: 'Cancelled', value: 'Cancelled' },
              { label: 'Rescheduled', value: 'Rescheduled' },
              { label: 'No Show', value: 'NoShow' },
            ]}
          />
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={filteredInterviews}
        isLoading={isLoading}
        errorMessage={isError ? getErrorMessage(error, 'Failed to load interviews.') : undefined}
        onRetry={refetch}
        page={page}
        totalPages={data?.pagination?.totalPages}
        onPageChange={setPage}
        keyExtractor={(item) => item.id}
        emptyMessage="No scheduled interviews found."
      />
    </div>
  );
};
