import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api/dashboardApi';
import { PageHeader } from '../../../components/ui/PageHeader';
import { Input } from '../../../components/ui/Input';
import { getErrorMessage } from '../../../lib/apiError';
import { useUserProfiles } from '../../auth/hooks/useUserProfiles';
import { DataTable, Column } from '../../../components/ui/DataTable';
import { Search, Clock, User } from 'lucide-react';
import { AuditLog } from '../types';

export const AuditLogsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['audit-logs', page],
    queryFn: () => dashboardApi.getAuditLogs({ page, pageSize: 50 }),
  });

  const auditLogs = data?.data || [];

  const profiles = useUserProfiles(auditLogs.map((log) => log.actorUserId));
  const getActor = (log: AuditLog) =>
    log.actorUserId ? profiles[log.actorUserId]?.email || log.actorUserId : 'System';

  const filteredLogs = auditLogs.filter((log) => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    return [log.action, getActor(log), log.entityType, log.entityId, log.correlationId].some(
      (text) => text?.toLowerCase().includes(term)
    );
  });

  const columns: Column<AuditLog>[] = [
    {
      header: 'Action Event',
      accessor: (log) => (
        <div>
          <span className="font-medium text-brand-950 text-[15px] block">{log.action || 'Event Log'}</span>
          {log.correlationId && (
            <span className="text-[13px] text-brand-500 font-mono block">
              Trace: {log.correlationId}
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Performed By',
      accessor: (log) => (
        <div className="flex items-center gap-1.5 text-[15px] text-brand-700 font-medium">
          <User className="w-3.5 h-3.5 text-brand-500" />
          <span>{getActor(log)}</span>
        </div>
      ),
    },
    {
      header: 'Target Resource',
      accessor: (log) => (
        <span className="text-[15px] font-mono text-brand-600">
          {log.entityType}: {log.entityId || 'N/A'}
        </span>
      ),
    },
    {
      header: 'IP Address',
      accessor: (log) => (
        <span className="text-[15px] font-mono text-brand-500">{log.ipAddress || 'Not recorded'}</span>
      ),
    },
    {
      header: 'Time (your time zone)',
      accessor: (log) => (
        <div className="flex items-center gap-1 text-[15px] text-brand-500">
          <Clock className="w-3.5 h-3.5" />
          <span>
            {new Date(log.createdAtUtc).toLocaleString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </span>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Audit log" text="Who changed jobs, applications and interviews, and when." />

      {/* Search */}
      <div className="flex items-center justify-between">
        <div className="w-full md:w-96">
          <Input
            placeholder="Filter this page by action, user, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-brand-500" />}
          />
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={filteredLogs}
        isLoading={isLoading}
        errorMessage={isError ? getErrorMessage(error, 'Failed to load audit logs.') : undefined}
        onRetry={refetch}
        page={page}
        totalPages={data?.pagination?.totalPages}
        onPageChange={setPage}
        keyExtractor={(item) => item.id}
        emptyMessage="No audit log events recorded yet."
      />
    </div>
  );
};
