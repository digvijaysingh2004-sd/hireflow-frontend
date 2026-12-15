import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '../api/dashboardApi';
import { Input } from '../../../components/ui/Input';
import { getErrorMessage } from '../../../lib/apiError';
import { useUserProfiles } from '../../auth/hooks/useUserProfiles';
import { DataTable, Column } from '../../../components/ui/DataTable';
import { Shield, Search, Clock, User } from 'lucide-react';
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
          <span className="font-bold text-slate-900 text-sm block">{log.action || 'Event Log'}</span>
          {log.correlationId && (
            <span className="text-[10px] text-slate-400 font-mono block">
              Trace: {log.correlationId}
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Performed By',
      accessor: (log) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-700 font-medium">
          <User className="w-3.5 h-3.5 text-slate-400" />
          <span>{getActor(log)}</span>
        </div>
      ),
    },
    {
      header: 'Target Resource',
      accessor: (log) => (
        <span className="text-xs font-mono text-slate-600">
          {log.entityType}: {log.entityId || 'N/A'}
        </span>
      ),
    },
    {
      header: 'IP Address',
      accessor: (log) => (
        <span className="text-xs font-mono text-slate-500">{log.ipAddress || 'Not recorded'}</span>
      ),
    },
    {
      header: 'Time (your time zone)',
      accessor: (log) => (
        <div className="flex items-center gap-1 text-xs text-slate-500">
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
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Shield className="w-6 h-6 text-indigo-600" />
            <span>Platform Security Audit Log</span>
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Audit trail of hiring activity: jobs, applications, and interviews.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
        <div className="w-full md:w-80">
          <Input
            placeholder="Filter this page by action, user, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-slate-400" />}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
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
    </div>
  );
};
