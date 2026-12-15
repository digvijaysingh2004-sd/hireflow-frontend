interface ApiErrorLike {
  code?: string;
  message?: string;
  response?: {
    data?: {
      detail?: string;
      message?: string;
      errors?: string[] | Record<string, string[]>;
    };
  };
}

/**
 * Turns a failed API call into text for the user. The backend answers with `message`,
 * a list of validation `errors`, or a ProblemDetails `detail`.
 */
export function getErrorMessage(err: unknown, fallback: string): string {
  if (!err || typeof err !== 'object') return fallback;
  const { code, message, response } = err as ApiErrorLike;

  if (response) {
    const data = response.data;
    if (data?.message) return data.message;
    if (data?.errors) {
      const errors = Object.values(data.errors).flat();
      if (errors.length > 0) return errors.join(' ');
    }
    return data?.detail || fallback;
  }

  if (code === 'ECONNABORTED' || message?.toLowerCase().includes('timeout')) {
    return 'Server is waking up or request timed out. Please retry.';
  }

  return fallback;
}
