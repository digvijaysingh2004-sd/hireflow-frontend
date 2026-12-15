export interface DashboardSummary {
  activeJobs: number;
  newApplications: number;
  pendingReviews: number;
  shortlistedApplications: number;
  scheduledInterviews: number;
  offersMade: number;
  hiredCandidates: number;
  applicationsByStatus: Record<string, number>;
}

export interface AuditLog {
  id: string;
  actorUserId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  oldValuesJson?: string;
  newValuesJson?: string;
  correlationId?: string;
  ipAddress?: string;
  createdAtUtc: string;
}

export interface AuditLogFilterParams {
  entityType?: string;
  action?: string;
  page?: number;
  pageSize?: number;
}
