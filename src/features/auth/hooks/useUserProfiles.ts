import { useQueries } from '@tanstack/react-query';
import { adminApi } from '../../admin/api/adminApi';
import { AdminUserItem } from '../../admin/types';
import { useAuth } from './useAuth';

/**
 * The hiring API only returns user IDs, so names and emails are looked up in the identity API.
 * That API allows Admins and Recruiters only; for anyone else the result stays empty.
 */
export function useUserProfiles(userIds: Array<string | null | undefined>) {
  const { user } = useAuth();
  const canLookUp = !!user?.roles?.some((r) => r === 'Admin' || r === 'Recruiter');
  const ids = canLookUp ? [...new Set(userIds.filter((id): id is string => !!id))] : [];

  const results = useQueries({
    queries: ids.map((id) => ({
      queryKey: ['user-profile', id],
      queryFn: () => adminApi.getUserById(id),
      staleTime: 1000 * 60 * 10,
      retry: false,
    })),
  });

  const profiles: Record<string, AdminUserItem | undefined> = {};
  ids.forEach((id, idx) => {
    profiles[id] = results[idx]?.data;
  });
  return profiles;
}

interface CandidateRef {
  candidateUserId: string;
  candidateName?: string | null;
  candidateEmail?: string | null;
}

/** Name and email to show for the candidates of the given applications or interviews. */
export function useCandidates(items: CandidateRef[]) {
  const profiles = useUserProfiles(
    items.filter((item) => !item.candidateName).map((item) => item.candidateUserId)
  );

  return (item: CandidateRef) => {
    const profile = profiles[item.candidateUserId];
    const email = item.candidateEmail || profile?.email;
    const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ');
    return {
      name:
        item.candidateName || fullName || email || `Candidate ${item.candidateUserId.slice(0, 8)}`,
      email,
    };
  };
}
