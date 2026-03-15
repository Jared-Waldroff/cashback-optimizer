import { useQuery } from '@apollo/client';
import { GET_MONTHLY_SUMMARY } from '../../../graphql/operations';
import { MonthlySummary } from '../../../shared/types/graphql';

interface UseMonthlySummaryResult {
  readonly summary: MonthlySummary | null;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly refetch: () => void;
}

/**
 * Fetches spending summary for a given month, grouped by category.
 *
 * Each category includes total spent, actual cashback, optimal cashback,
 * and transaction count. The overall optimization score is also included.
 *
 * @param month - Month number (1-12).
 * @param year - Four-digit year.
 * @returns Monthly summary data, loading/error states, and refetch function.
 */
export function useMonthlySummary(month: number, year: number): UseMonthlySummaryResult {
  const { data, loading, error, refetch } = useQuery<{
    monthlySummary: MonthlySummary;
  }>(GET_MONTHLY_SUMMARY, {
    variables: { month, year },
  });

  return {
    summary: data?.monthlySummary ?? null,
    isLoading: loading,
    error: error?.message ?? null,
    refetch: () => { refetch(); },
  };
}
