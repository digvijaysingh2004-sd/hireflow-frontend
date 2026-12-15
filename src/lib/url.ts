/**
 * Returns the URL only if it is a plain web link. User-supplied links (resumes, meeting rooms)
 * must go through this before being used as an href, so that `javascript:` URLs never run.
 */
export function safeHttpUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  try {
    const { protocol } = new URL(url);
    return protocol === 'http:' || protocol === 'https:' ? url : undefined;
  } catch {
    return undefined;
  }
}
