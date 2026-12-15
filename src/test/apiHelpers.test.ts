import { describe, it, expect } from 'vitest';
import { getErrorMessage } from '../lib/apiError';
import { safeHttpUrl } from '../lib/url';
import { formatSalaryRange } from '../features/jobs/salary';
import { registerSchema } from '../features/auth/schemas';

const withData = (data: unknown) => ({
  message: 'Request failed with status code 400',
  response: { data },
});

describe('getErrorMessage', () => {
  it('reads every error shape the backend sends', () => {
    expect(getErrorMessage(withData({ message: 'Already applied.' }), 'x')).toBe('Already applied.');
    expect(getErrorMessage(withData({ errors: ['A.', 'B.'] }), 'x')).toBe('A. B.');
    expect(getErrorMessage(withData({ errors: { Title: ['Required.'] } }), 'x')).toBe('Required.');
    expect(getErrorMessage(withData({ detail: 'Rate limit exceeded.' }), 'x')).toBe('Rate limit exceeded.');
  });

  it('never shows the raw axios message', () => {
    expect(getErrorMessage(withData(undefined), 'Failed to save')).toBe('Failed to save');
    expect(getErrorMessage({ message: 'Network Error' }, 'Failed to save')).toBe('Failed to save');
  });
});

describe('safeHttpUrl', () => {
  it('only lets web links through', () => {
    expect(safeHttpUrl('https://example.com/cv.pdf')).toBe('https://example.com/cv.pdf');
    expect(safeHttpUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeHttpUrl(' JaVaScRiPt:alert(1)')).toBeUndefined();
    expect(safeHttpUrl('data:text/html,hi')).toBeUndefined();
    expect(safeHttpUrl('not a url')).toBeUndefined();
    expect(safeHttpUrl(null)).toBeUndefined();
  });
});

describe('formatSalaryRange', () => {
  it('uses the currency of the job', () => {
    expect(formatSalaryRange({ salaryMin: 100000, salaryMax: 150000, currency: 'USD' })).toBe('$100,000 - $150,000');
    expect(formatSalaryRange({ salaryMax: 1500000, currency: 'INR' })).toBe('Up to ₹15,00,000');
    expect(formatSalaryRange({ currency: 'USD' })).toBeNull();
  });
});

describe('registerSchema', () => {
  it('requires a special character, like the backend', () => {
    const base = { firstName: 'Jane', lastName: 'Doe', email: 'jane@example.com' };
    const parse = (password: string) =>
      registerSchema.safeParse({ ...base, password, confirmPassword: password }).success;
    expect(parse('Passw0rdX')).toBe(false);
    expect(parse('Passw0rd!')).toBe(true);
  });
});
