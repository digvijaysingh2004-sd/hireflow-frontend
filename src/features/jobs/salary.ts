import { Job } from './types';

function formatAmount(amount: number, currency: string): string {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    // Not a valid currency code
    return `${currency} ${amount}`;
  }
}

export function formatSalaryRange(
  job: Pick<Job, 'salaryMin' | 'salaryMax' | 'currency'>
): string | null {
  const currency = job.currency || 'USD';
  const min = job.salaryMin ? formatAmount(job.salaryMin, currency) : null;
  const max = job.salaryMax ? formatAmount(job.salaryMax, currency) : null;

  if (min && max) return `${min} - ${max}`;
  if (min) return `From ${min}`;
  if (max) return `Up to ${max}`;
  return null;
}
