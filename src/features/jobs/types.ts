export type JobStatus = 'Draft' | 'Published' | 'Closed';
export type EmploymentType = 'FullTime' | 'PartTime' | 'Contract' | 'Internship';
export type WorkMode = 'Onsite' | 'Hybrid' | 'Remote';

export interface Company {
  id: string;
  name: string;
  slug: string;
  website?: string;
  description?: string;
}

export interface Job {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  slug: string;
  description: string;
  requirements?: string;
  department?: string;
  location?: string;
  employmentType: EmploymentType;
  workMode?: WorkMode;
  experienceMinYears?: number;
  experienceMaxYears?: number;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  skills: string[];
  status: JobStatus;
  createdByUserId: string;
  publishedAtUtc?: string;
  closingAtUtc?: string;
  closedAtUtc?: string;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface CreateJobData {
  companyId: string;
  title: string;
  description: string;
  requirements?: string;
  department?: string;
  location?: string;
  employmentType: EmploymentType;
  workMode?: WorkMode;
  experienceMinYears?: number;
  experienceMaxYears?: number;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  skills: string[];
  closingAtUtc?: string;
}

export interface JobFilterParams {
  search?: string;
  status?: JobStatus;
  location?: string;
  workMode?: WorkMode;
  employmentType?: EmploymentType;
  minExperience?: number;
  page?: number;
  pageSize?: number;
  sort?: string;
}

export interface JobStatistics {
  jobId: string;
  jobTitle: string;
  totalApplications: number;
  applicationsByStatus: Record<string, number>;
}
