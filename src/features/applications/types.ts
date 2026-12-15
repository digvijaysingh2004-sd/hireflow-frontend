export type ApplicationStatus =
  | 'Submitted'
  | 'UnderReview'
  | 'Shortlisted'
  | 'InterviewScheduled'
  | 'Offered'
  | 'Hired'
  | 'Rejected'
  | 'Withdrawn';

const FINAL_STATUSES: ApplicationStatus[] = ['Withdrawn', 'Rejected', 'Hired'];

/** The backend does not let anyone move an application out of these states. */
export const isFinalStatus = (status: ApplicationStatus) => FINAL_STATUSES.includes(status);

export interface ApplicationTimelineItem {
  id: string;
  fromStatus?: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  changedByUserId?: string;
  comment?: string;
  changedAtUtc: string;
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  candidateUserId: string;
  /** Missing on older applications. */
  candidateName?: string | null;
  candidateEmail?: string | null;
  resumeUrl?: string;
  coverNote?: string;
  status: ApplicationStatus;
  appliedAtUtc: string;
  updatedAtUtc?: string;
}

export interface SubmitApplicationData {
  resumeUrl?: string;
  coverNote?: string;
}

export interface ApplicationFilterParams {
  status?: ApplicationStatus;
  page?: number;
  pageSize?: number;
}

export interface UpdateApplicationStatusData {
  status: ApplicationStatus;
  comment?: string;
}
