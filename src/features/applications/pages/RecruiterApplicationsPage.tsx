import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { jobsApi } from '../../jobs/api/jobsApi';
import { applicationsApi } from '../api/applicationsApi';
import { Avatar } from '../../../components/ui/Avatar';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { getErrorMessage } from '../../../lib/apiError';
import { useCandidates } from '../../auth/hooks/useUserProfiles';
import { Select } from '../../../components/ui/Select';
import { DataTable, Column } from '../../../components/ui/DataTable';
import { ApplicantScreeningDrawer } from '../components/ApplicantScreeningDrawer';
import { Search, Eye } from 'lucide-react';
import { Application, ApplicationStatus } from '../types';

export const RecruiterApplicationsPage: React.FC = () => {
  // The URL holds the job, so links from the jobs table and the sidebar both work
  const [searchParams, setSearchParams] = useSearchParams();
  const jobId = searchParams.get('jobId') || '';
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [page, setPage] = useState(1);

  useEffect(() => setPage(1), [jobId]);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);

  const { data: jobsData } = useQuery({
    queryKey: ['recruiter-jobs', 'options'],
    queryFn: () => jobsApi.getJobs({ pageSize: 100 }),
  });

  const jobOptions = (jobsData?.data || []).map((job) => ({
    label: `${job.title} (${job.status})`,
    value: job.id,
  }));
  if (jobId && !jobOptions.some((option) => option.value === jobId)) {
    jobOptions.unshift({ label: 'Selected job', value: jobId });
  }

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['recruiter-applications', jobId, statusFilter, page],
    queryFn: () =>
      applicationsApi.getStaffApplications(jobId || undefined, {
        status: statusFilter !== 'ALL' ? (statusFilter as ApplicationStatus) : undefined,
        page,
        pageSize: 20,
      }),
  });

  const applications = data?.data || [];
  const getCandidate = useCandidates(applications);

  const filteredApplications = applications.filter((app) => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    const { name, email } = getCandidate(app);
    return [name, email, app.jobTitle].some((text) => text?.toLowerCase().includes(term));
  });

  const columns: Column<Application>[] = [
    {
      header: 'Candidate',
      accessor: (app) => {
        const { name, email } = getCandidate(app);
        return (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={name} />
            <div className="min-w-0">
              <span className="block font-medium">{name}</span>
              {email && email !== name && <span className="block truncate text-brand-500">{email}</span>}
            </div>
          </div>
        );
      },
    },
    {
      header: 'Job Title',
      accessor: (app) => (
        <div>
          <span className="font-medium text-brand-950 text-[15px]">{app.jobTitle || 'Job Position'}</span>
          {app.companyName && (
            <span className="block text-[15px] text-brand-500">{app.companyName}</span>
          )}
        </div>
      ),
    },
    {
      header: 'Stage Status',
      accessor: (app) => (
        <Badge status={app.status} size="sm">
          {app.status}
        </Badge>
      ),
    },
    {
      header: 'Applied Date',
      accessor: (app) => (
        <span className="text-[15px] text-brand-500">
          {new Date(app.appliedAtUtc).toLocaleDateString()}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: (app) => (
        <div className="flex flex-wrap items-center xl:justify-end xl:flex-nowrap">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Eye className="w-3.5 h-3.5" />}
            onClick={() => setSelectedApplication(app)}
          >
            Review Candidate
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Applicants" text="Review people, move them to the next stage and plan interviews." />

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full md:w-96">
          <Select
            aria-label="Job"
            value={jobId}
            onChange={(e) => setSearchParams(e.target.value ? { jobId: e.target.value } : {})}
            options={[{ label: 'All Jobs', value: '' }, ...jobOptions]}
          />
        </div>

        <div className="w-full md:w-96">
          <Input
            placeholder="Filter this page by candidate or job..."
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
              { label: 'All Application Stages', value: 'ALL' },
              { label: 'Submitted', value: 'Submitted' },
              { label: 'Under Review', value: 'UnderReview' },
              { label: 'Shortlisted', value: 'Shortlisted' },
              { label: 'Interview Scheduled', value: 'InterviewScheduled' },
              { label: 'Offered', value: 'Offered' },
              { label: 'Hired', value: 'Hired' },
              { label: 'Rejected', value: 'Rejected' },
              { label: 'Withdrawn', value: 'Withdrawn' },
            ]}
          />
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={filteredApplications}
        isLoading={isLoading}
        errorMessage={isError ? getErrorMessage(error, 'Failed to load applications.') : undefined}
        onRetry={refetch}
        page={page}
        totalPages={data?.pagination?.totalPages}
        onPageChange={setPage}
        keyExtractor={(item) => item.id}
        emptyMessage="No candidate applications found."
      />

      {selectedApplication && (
        <ApplicantScreeningDrawer
          isOpen={!!selectedApplication}
          onClose={() => setSelectedApplication(null)}
          application={selectedApplication}
          onSuccess={() => queryClient.invalidateQueries()}
        />
      )}
    </div>
  );
};
