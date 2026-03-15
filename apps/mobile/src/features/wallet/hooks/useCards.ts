import { useQuery } from '@apollo/client';
import { GET_ME } from '../../../graphql/operations';
import { User } from '../../../shared/types/graphql';

interface UseCardsResult {
  readonly user: User | null;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly refetch: () => void;
}

/**
 * Fetches the current user's profile and card wallet.
 *
 * Returns the user object with their active cards and reward rules.
 * Used by the HomeScreen to display the card carousel and by
 * AddTransactionScreen to let users select which card they used.
 *
 * @returns User data, loading/error states, and refetch function.
 */
export function useCards(): UseCardsResult {
  const { data, loading, error, refetch } = useQuery<{ me: User }>(GET_ME);

  return {
    user: data?.me ?? null,
    isLoading: loading,
    error: error?.message ?? null,
    refetch: () => { refetch(); },
  };
}
