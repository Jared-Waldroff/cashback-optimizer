import { useQuery } from '@apollo/client';
import { GET_OPTIMIZATION_SCORE } from '../../../graphql/operations';
import { OptimizationScore } from '../../../shared/types/graphql';

interface UseOptimizationScoreResult {
  readonly score: OptimizationScore | null;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly refetch: () => void;
}

/**
 * Fetches the optimization score for a given month.
 *
 * The score represents how well the user is maximizing their cashback:
 * - 100 = perfect (every purchase used the best card)
 * - <70 = needs attention (significant cashback being left on the table)
 *
 * @param month - Month number (1-12).
 * @param year - Four-digit year.
 * @returns Score data, loading/error states, and refetch function.
 */
export function useOptimizationScore(month: number, year: number): UseOptimizationScoreResult {
  const { data, loading, error, refetch } = useQuery<{
    optimizationScore: OptimizationScore;
  }>(GET_OPTIMIZATION_SCORE, {
    variables: { month, year },
  });

  return {
    score: data?.optimizationScore ?? null,
    isLoading: loading,
    error: error?.message ?? null,
    refetch: () => { refetch(); },
  };
}
