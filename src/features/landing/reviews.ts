export interface Review {
  author: string;
  role: string;
  /** Reviewer's photo, e.g. '/media/reviews/name.webp'. Without one, the first letter of the name is shown. */
  photo?: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
}

/**
 * These are SAMPLES, not real Google reviews, and the page says so while `isSample` is true.
 * To go live: paste your real reviews here (with `photo` for each reviewer's picture), set
 * `profileUrl` to your Google Business Profile link, and set `isSample` to false.
 */
export const googleReviews: { isSample: boolean; profileUrl: string | null; items: Review[] } = {
  isSample: true,
  profileUrl: null,
  items: [
    { author: 'Sample reviewer 1', role: 'Candidate', rating: 5, text: 'I could see exactly when my application moved to shortlisted. No more guessing or chasing emails.' },
    { author: 'Sample reviewer 2', role: 'Recruiter', rating: 5, text: 'Screening, status updates and interviews are in one place. My whole week is on one screen.' },
    { author: 'Sample reviewer 3', role: 'Candidate', rating: 4, text: 'Applying took a couple of minutes and the interview link was waiting in my account.' },
    { author: 'Sample reviewer 4', role: 'Hiring manager', rating: 5, text: 'The candidate history makes handovers simple. Everyone knows what was decided and when.' },
    { author: 'Sample reviewer 5', role: 'Candidate', rating: 5, text: 'Clear job pages with salary and skills up front. I only applied to roles that really fit.' },
    { author: 'Sample reviewer 6', role: 'Recruiter', rating: 4, text: 'Rescheduling an interview is quick and the candidate sees the new time straight away.' },
  ],
};
