import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { applicationsApi } from '../api/applicationsApi';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Pagination } from '../../../components/ui/Pagination';
import { getErrorMessage } from '../../../lib/apiError';
import { Select } from '../../../components/ui/Select';
import { WithdrawApplicationModal } from '../components/WithdrawApplicationModal';
import { FileText, Eye, Ban, Search, Calendar, Briefcase } from 'lucide-react';
import { ApplicationStatus, isFinalStatus } from '../types';

const JOURNEY: ApplicationStatus[] = ['Submitted', 'UnderReview', 'Shortlisted', 'InterviewScheduled', 'Offered', 'Hired'];

/** How far the application has come. Rejected and withdrawn ones have no progress to show. */
const StageProgress: React.FC<{ status: ApplicationStatus }> = ({ status }) => {
  const reached = JOURNEY.indexOf(status);
  if (reached < 0) return null;
  return (
    <div className="flex max-w-md gap-1.5 pt-3" role="img" aria-label={`Stage ${reached + 1} of ${JOURNEY.length}`}>
      {JOURNEY.map((stage, i) => (
        <span key={stage} className={`h-1.5 flex-1 rounded-full ${i <= reached ? 'bg-ember-500' : 'bg-mist-200'}`} />
      ))}
    </div>
  );
};

export const CandidateApplicationsPage: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['my-applications', statusFilter, page],
    queryFn: () =>
      applicationsApi.getMyApplications({
        status: statusFilter !== 'ALL' ? (statusFilter as ApplicationStatus) : undefined,
        page,
        pageSize: 20,
      }),
  });

  const applications = data?.data || [];

  const filteredApplications = applications.filter((app) => {
    if (!searchTerm.trim()) return true;
    const title = app.jobTitle.toLowerCase();
    const company = app.companyName.toLowerCase();
    return title.includes(searchTerm.toLowerCase()) || company.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <PageHeader title="My applications" text="See where each application stands.">
        <Link to="/jobs">
          <Button variant="primary" leftIcon={<Briefcase className="w-4 h-4" />}>
            Explore Open Positions
          </Button>
        </Link>
      </PageHeader>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full md:w-96">
          <Input
            placeholder="Filter this page by job or company..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-brand-500" />}
          />
        </div>

        <div className="w-full md:w-60">
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { label: 'All Statuses', value: 'ALL' },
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

      {/* Applications List */}
      {isLoading ? (
        <div className="p-12 panel text-center space-y-3">
          <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-[15px] text-brand-500 font-medium">Fetching your application history...</p>
        </div>
      ) : isError ? (
        <div className="bg-red-50 p-6 rounded-2xl border border-red-200 text-center space-y-3">
          <p className="text-red-700 text-[15px] font-medium">
            {getErrorMessage(error, 'Failed to load applications.')}
          </p>
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : filteredApplications.length === 0 ? (
        <div className="p-12 panel text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-mist-100 flex items-center justify-center mx-auto text-brand-500">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-medium text-brand-950">No applications found</h3>
            <p className="text-[15px] text-brand-500 mt-1 max-w-md mx-auto">
              {searchTerm || statusFilter !== 'ALL'
                ? 'Try adjusting your search criteria or status filter.'
                : 'You have not submitted any job applications yet.'}
            </p>
          </div>
          {!searchTerm && statusFilter === 'ALL' && (
            <Link to="/jobs">
              <Button variant="primary" size="sm">
                Browse Jobs
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredApplications.map((app) => (
            <div
              key={app.id}
              className="flex flex-col justify-between gap-5 p-5 panel sm:p-7 md:flex-row md:items-center"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h3 className="text-2xl font-medium tracking-tight">{app.jobTitle || 'Job Application'}</h3>
                  <Badge status={app.status} size="sm">
                    {app.status}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-brand-500">
                  {app.companyName && <span>{app.companyName}</span>}
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Applied on {new Date(app.appliedAtUtc).toLocaleDateString()}
                  </span>
                </div>
                <StageProgress status={app.status} />
              </div>

              <div className="flex items-center gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-mist-200 shrink-0">
                <Link to={`/candidate/applications/${app.id}`}>
                  <Button variant="secondary" size="sm" leftIcon={<Eye className="w-3.5 h-3.5" />}>
                    View Timeline
                  </Button>
                </Link>

                {!isFinalStatus(app.status) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    leftIcon={<Ban className="w-3.5 h-3.5" />}
                    onClick={() => setSelectedAppId(app.id)}
                  >
                    Withdraw
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && !isError && (
        <Pagination
          page={page}
          totalPages={data?.pagination?.totalPages ?? 1}
          onPageChange={setPage}
        />
      )}

      {selectedAppId && (
        <WithdrawApplicationModal
          isOpen={!!selectedAppId}
          onClose={() => setSelectedAppId(null)}
          applicationId={selectedAppId}
          onSuccess={() => queryClient.invalidateQueries()}
        />
      )}
    </div>
  );
};
