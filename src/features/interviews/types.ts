export type InterviewStatus = 'Scheduled' | 'Rescheduled' | 'Cancelled' | 'Completed' | 'NoShow';

/** Interviews that are still going to take place. */
export const isPending = (status: InterviewStatus) =>
  status === 'Scheduled' || status === 'Rescheduled';

export interface Interview {
  id: string;
  applicationId: string;
  candidateUserId: string;
  jobTitle: string;
  companyName: string;
  scheduledByUserId: string;
  startsAtUtc: string;
  endsAtUtc: string;
  meetingUrl?: string;
  notes?: string;
  status: InterviewStatus;
  createdAtUtc: string;
}

export interface ScheduleInterviewData {
  startsAtUtc: string;
  endsAtUtc: string;
  meetingUrl?: string;
  notes?: string;
}

export interface InterviewFilterParams {
  status?: InterviewStatus;
  page?: number;
  pageSize?: number;
}
