import { useState } from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { App } from '../app/App';
import { ToastProvider } from '../components/ui/ToastContext';
import { AuthProvider } from '../features/auth/context/AuthContext';
import { UserRole } from '../features/auth/types';
import { JobSearchFilterBar } from '../features/jobs/components/JobSearchFilterBar';
import { JobFilterParams } from '../features/jobs/types';
import { hiringClient, identityClient } from '../lib/apiClient';
import { authStorage } from '../lib/authStorage';

// Responses below follow the DTOs of the backend
const paged = (items: unknown[], totalPages = 1) => ({
  items,
  page: 1,
  pageSize: 20,
  totalCount: items.length,
  totalPages,
  hasNextPage: totalPages > 1,
});
const inDays = (days: number) => new Date(Date.now() + days * 86400000).toISOString();

const job = {
  id: 'job-1', companyId: 'c1', companyName: 'Acme', title: 'Backend Engineer', slug: 'be',
  description: 'Build APIs', requirements: 'Knows PostgreSQL', location: 'Pune', employmentType: 'FullTime',
  status: 'Published', salaryMin: 100000, salaryMax: 150000, currency: 'USD', skills: ['C#'],
  createdByUserId: 'u9', createdAtUtc: inDays(-5), updatedAtUtc: inDays(-5), publishedAtUtc: inDays(-5),
  department: 'Platform', workMode: 'Remote',
};
const application = {
  id: 'app-1', jobId: 'job-1', jobTitle: 'Backend Engineer', companyName: 'Acme', candidateUserId: 'cand-1',
  resumeUrl: 'javascript:alert(1)', coverNote: 'Hire me', status: 'Submitted',
  appliedAtUtc: inDays(-2), updatedAtUtc: inDays(-1),
};
const interview = (id: string, jobTitle: string, status: string, days: number) => ({
  id, applicationId: 'app-1', candidateUserId: 'cand-1', jobTitle, companyName: 'Acme', scheduledByUserId: 'u9',
  startsAtUtc: inDays(days), endsAtUtc: inDays(days + 0.04), meetingUrl: 'https://meet.example.com/x', status,
  notes: null, createdAtUtc: inDays(-3),
});

const hiring: Record<string, unknown> = {
  '/api/v1/jobs': paged([job], 3),
  '/api/v1/jobs/job-1': job,
  '/api/v1/jobs/job-1/statistics': { jobId: 'job-1', jobTitle: 'Backend Engineer', totalApplications: 7, applicationsByStatus: {} },
  '/api/v1/applications': paged([application]),
  '/api/v1/applications/app-1': application,
  '/api/v1/me/applications': paged([application]),
  '/api/v1/me/applications/app-1': application,
  '/api/v1/applications/app-1/history': [
    { id: 'h1', applicationId: 'app-1', fromStatus: 'Submitted', toStatus: 'UnderReview', changedByUserId: 'u9', comment: 'Looks good', changedAtUtc: inDays(-1) },
  ],
  '/api/v1/me/interviews': paged([
    interview('i1', 'Moved Job', 'Rescheduled', 2),
    interview('i2', 'Past Job', 'Scheduled', -2),
    interview('i3', 'Cancelled Job', 'Cancelled', 3),
  ]),
  '/api/v1/interviews': paged([interview('i1', 'Moved Job', 'Rescheduled', 2)]),
  '/api/v1/dashboard/summary': { activeJobs: 11, newApplications: 22, pendingReviews: 1, shortlistedApplications: 1, scheduledInterviews: 33, offersMade: 1, hiredCandidates: 44, applicationsByStatus: {} },
  '/api/v1/audit-logs': paged([
    { id: 'l1', actorUserId: 'cand-1', action: 'JobClosed', entityType: 'Job', entityId: 'job-1', ipAddress: null, createdAtUtc: inDays(-1) },
  ]),
  '/api/v1/companies': paged([{ id: 'c1', name: 'Acme' }]),
};
const identity: Record<string, unknown> = {
  '/api/v1/users/cand-1': { id: 'cand-1', email: 'jane@example.com', firstName: 'Jane', lastName: 'Doe', roles: ['Candidate'], isActive: true },
};

const serve = (routes: Record<string, unknown>) => async (url: string) => {
  if (!(url in routes)) throw new Error(`Unexpected request: ${url}`);
  return { data: routes[url] } as never;
};

let queryClient: QueryClient;

function open(path: string, role?: UserRole) {
  if (role) {
    authStorage.setSession(
      { accessToken: 't', refreshToken: 'r', expiresIn: 900 },
      { id: 'me', email: 'me@example.com', firstName: 'Me', lastName: 'Test', isEmailVerified: true, roles: [role] }
    );
  }
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <AuthProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  authStorage.clearSession();
  vi.spyOn(hiringClient, 'get').mockImplementation(serve(hiring));
  vi.spyOn(identityClient, 'get').mockImplementation(serve(identity));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('job search', () => {
  it('stays on the chosen page and is idle when nothing is typed', () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    const Host = () => {
      const [filters, setFilters] = useState<JobFilterParams>({ page: 2, pageSize: 12, status: 'Published' });
      return (
        <JobSearchFilterBar
          filters={filters}
          onFilterChange={(next) => {
            onChange(next);
            setFilters(next);
          }}
        />
      );
    };
    render(<Host />);
    act(() => void vi.advanceTimersByTime(3000));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.change(screen.getByPlaceholderText(/search job title/i), { target: { value: 'react' } });
    act(() => void vi.advanceTimersByTime(3000));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ search: 'react', page: 1, status: 'Published' }));

    fireEvent.click(screen.getByRole('button', { name: /reset/i }));
    act(() => void vi.advanceTimersByTime(3000));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ pageSize: 12, status: 'Published' }));
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('applies the search from a category link and shows company and currency', async () => {
    open('/jobs?search=Backend');
    expect(await screen.findByText('Acme')).toBeInTheDocument();
    expect(screen.getByText('$100,000 - $150,000')).toBeInTheDocument();
    expect(hiringClient.get).toHaveBeenCalledWith('/api/v1/jobs', { params: expect.objectContaining({ search: 'Backend' }) });
  });
});

describe('home page', () => {
  it('shows live jobs and marks sample reviews as samples', async () => {
    open('/');
    expect(await screen.findByRole('link', { name: 'Backend Engineer' })).toHaveAttribute('href', '/jobs/job-1');
    expect(screen.getByText(/sample content/i)).toBeInTheDocument();
  });

  it('has a bar of icons for phones with every main link and sign in', () => {
    open('/');
    const bar = screen.getByRole('navigation', { name: 'Phone' });
    for (const name of ['Home', 'Find jobs', 'How it works', 'Reviews', 'Sign in']) {
      expect(within(bar).getByRole('link', { name })).toBeInTheDocument();
    }
    expect(within(bar).getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  });
});

describe('job detail', () => {
  it('shows requirements, and Apply only to people who can apply', async () => {
    const guest = open('/jobs/job-1');
    expect(await screen.findByText('Knows PostgreSQL')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /apply now/i })).toBeInTheDocument();
    guest.unmount();

    open('/jobs/job-1', 'Recruiter');
    expect(await screen.findByText('Knows PostgreSQL')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /apply now/i })).not.toBeInTheDocument();
  });
});

describe('theme', () => {
  it('switches to dark mode, remembers it, and switches back', () => {
    open('/login');
    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('hireflow_theme')).toBe('dark');
    fireEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }));
    expect(document.documentElement).not.toHaveClass('dark');
    expect(localStorage.getItem('hireflow_theme')).toBe('light');
  });
});

describe('recruiter pages', () => {
  it('dashboard shows the numbers from the API', async () => {
    open('/recruiter/dashboard', 'Recruiter');
    for (const value of ['11', '22', '33', '44']) {
      expect(await screen.findByText(value)).toBeInTheDocument();
    }
  });

  it('jobs table shows applicant counts, pages, and a visible delete icon', async () => {
    open('/recruiter/jobs', 'Recruiter');
    expect(await screen.findByText('7')).toBeInTheDocument();
    expect(screen.getByText('Platform • Pune • Remote')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete Backend Engineer' }).querySelector('svg')).not.toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    await waitFor(() =>
      expect(hiringClient.get).toHaveBeenCalledWith('/api/v1/jobs', { params: expect.objectContaining({ page: 2 }) })
    );
  });

  it('shows a load failure instead of an empty table', async () => {
    vi.mocked(hiringClient.get).mockRejectedValue({ response: { data: { message: 'Database unavailable' } } });
    open('/recruiter/interviews', 'Recruiter');
    expect(await screen.findByText('Database unavailable')).toBeInTheDocument();
  });

  it('lists all applicants and sends status changes and interviews in the backend format', async () => {
    const patch = vi.spyOn(hiringClient, 'patch').mockResolvedValue({ data: {} } as never);
    const post = vi.spyOn(hiringClient, 'post').mockResolvedValue({ data: {} } as never);
    open('/recruiter/applications', 'Recruiter');

    expect(await screen.findByText('Jane Doe')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /review candidate/i }));

    // The stored resume link is a script, so it must not be clickable
    expect(screen.queryByRole('link', { name: /view resume/i })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/select next stage/i), { target: { value: 'Hired' } });
    fireEvent.change(screen.getByPlaceholderText(/reason for status change/i), { target: { value: 'Great fit' } });
    fireEvent.click(screen.getByRole('button', { name: /update stage status/i }));
    await waitFor(() =>
      expect(patch).toHaveBeenCalledWith('/api/v1/applications/app-1/status', { status: 'Hired', comment: 'Great fit' })
    );

    fireEvent.click(screen.getByRole('button', { name: 'Schedule' }));
    fireEvent.click(screen.getByRole('button', { name: 'Schedule Interview' }));
    await waitFor(() => expect(post).toHaveBeenCalled());
    const [url, body] = post.mock.calls[0] as [string, { startsAtUtc: string; endsAtUtc: string; meetingUrl?: string }];
    expect(url).toBe('/api/v1/applications/app-1/interviews');
    const hoursAhead = (new Date(body.startsAtUtc).getTime() - Date.now()) / 3600000;
    expect(hoursAhead).toBeGreaterThan(23.9);
    expect(hoursAhead).toBeLessThan(24.1);
    expect(new Date(body.endsAtUtc) > new Date(body.startsAtUtc)).toBe(true);
    expect(body.meetingUrl).toBeUndefined();
  });

  it('interviews can be cancelled after being rescheduled', async () => {
    const del = vi.spyOn(hiringClient, 'delete').mockResolvedValue({ data: {} } as never);
    open('/recruiter/interviews', 'Recruiter');
    expect(await screen.findByText('Moved Job')).toBeInTheDocument();
    expect(screen.queryByText(/invalid date/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(del).toHaveBeenCalledWith('/api/v1/interviews/i1'));
  });
});

describe('create job', () => {
  it('sends the skills and the chosen company', async () => {
    const post = vi.spyOn(hiringClient, 'post').mockResolvedValue({ data: { id: 'new' } } as never);
    open('/recruiter/jobs', 'Recruiter');
    fireEvent.click(await screen.findByRole('button', { name: /post new job opening/i }));
    await screen.findByRole('option', { name: 'Acme' });
    const type = (label: RegExp, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    type(/job title/i, 'Dev');
    type(/department/i, 'Eng');
    type(/location/i, 'Pune');
    type(/skills/i, 'React, , SQL ');
    fireEvent.change(screen.getByPlaceholderText(/detailed description/i), { target: { value: 'Text' } });
    fireEvent.click(screen.getByRole('button', { name: /create job listing/i }));
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith('/api/v1/jobs', expect.objectContaining({ companyId: 'c1', skills: ['React', 'SQL'] }))
    );
    expect(post).toHaveBeenCalledTimes(1);
  });
});

describe('candidate pages', () => {
  it('application detail shows dates, cover note and timeline', async () => {
    open('/candidate/applications/app-1', 'Candidate');
    expect(await screen.findByText('Hire me')).toBeInTheDocument();
    expect(await screen.findByText('Under Review')).toBeInTheDocument();
    expect(screen.getByText(/looks good/i)).toBeInTheDocument();
    expect(screen.queryByText(/invalid date|N\/A/i)).not.toBeInTheDocument();
  });

  it('upcoming interviews include rescheduled ones but not past or cancelled ones', async () => {
    open('/candidate/interviews', 'Candidate');
    expect(await screen.findByText('Moved Job')).toBeInTheDocument();
    expect(screen.queryByText('Past Job')).not.toBeInTheDocument();
    expect(screen.queryByText('Cancelled Job')).not.toBeInTheDocument();
    expect(screen.queryByText(/invalid date/i)).not.toBeInTheDocument();
  });

  it('signing out clears cached data', async () => {
    vi.spyOn(identityClient, 'post').mockResolvedValue({ data: {} } as never);
    open('/candidate/applications', 'Candidate');
    await screen.findByText('Backend Engineer');
    fireEvent.click(screen.getByRole('button', { name: /sign out/i }));
    await screen.findByRole('heading', { name: 'Welcome back' });
    expect(queryClient.getQueryCache().findAll({ queryKey: ['my-applications'] })).toHaveLength(0);
  });
});

describe('audit log', () => {
  it('shows who did what, without an invented IP address', async () => {
    open('/admin/audit-logs', 'Admin');
    const row = (await screen.findByText('JobClosed')).closest('tr')!;
    expect(await within(row).findByText('jane@example.com')).toBeInTheDocument();
    expect(within(row).getByText('Job: job-1')).toBeInTheDocument();
    expect(within(row).getByText('Not recorded')).toBeInTheDocument();
  });
});

describe('verification code emails', () => {
  async function registerAccount(response: object) {
    const post = vi.spyOn(identityClient, 'post').mockResolvedValue({ data: response } as never);
    open('/register');
    const fill = (placeholder: string, value: string, index = 0) =>
      fireEvent.change(screen.getAllByPlaceholderText(placeholder)[index], { target: { value } });
    fill('Jane', 'Asha');
    fill('Doe', 'Sharma');
    fill('jane.doe@example.com', 'asha@example.com');
    fill('••••••••', 'SecurePass123!', 0);
    fill('••••••••', 'SecurePass123!', 1);
    fireEvent.submit(screen.getByPlaceholderText('Jane').closest('form')!);
    await screen.findByText('Email Verification');
    return post;
  }

  it('says so when the account was created but the email failed, and can resend', async () => {
    const post = await registerAccount({ userId: 'u1', emailSent: false });
    expect(screen.getByText(/could not send the verification email/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /resend otp code/i }));
    expect(await screen.findByText(/new code is on its way/i)).toBeInTheDocument();
    expect(post).toHaveBeenLastCalledWith('/api/v1/auth/resend-otp', { email: 'asha@example.com', purpose: 'EmailVerification' });
  });

  it('shows no warning when the email was sent', async () => {
    await registerAccount({ userId: 'u1' });
    expect(screen.queryByText(/could not send/i)).not.toBeInTheDocument();
  });

  it('password reset offers a way to request another code', () => {
    open('/reset-password');
    expect(screen.getByRole('link', { name: /request a new one/i })).toHaveAttribute('href', '/forgot-password');
  });
});
