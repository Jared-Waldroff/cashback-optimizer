import { useQuery } from '@apollo/client';
import { GET_TRANSACTIONS } from '../../../graphql/operations';
import { MerchantCategory, TransactionConnection } from '../../../shared/types/graphql';

interface UseTransactionsOptions {
  readonly category?: MerchantCategory;
  readonly limit?: number;
}

interface UseTransactionsResult {
  readonly transactions: TransactionConnection | null;
  readonly isLoading: boolean;
  readonly error: string | null;
  readonly refetch: () => void;
  readonly fetchMore: () => void;
}

/**
 * Fetches paginated transactions with optional category filtering.
 *
 * Each transaction includes the card used, cashback earned,
 * and an optimization tip if a better card existed.
 *
 * Supports pull-to-refresh via refetch() and infinite scroll via fetchMore().
 *
 * @param options - Category filter and page size.
 * @returns Transaction list, loading/error states, and pagination functions.
 */
export function useTransactions(options: UseTransactionsOptions = {}): UseTransactionsResult {
  const { category, limit = 20 } = options;

  const { data, loading, error, refetch, fetchMore: apolloFetchMore } = useQuery<{
    transactions: TransactionConnection;
  }>(GET_TRANSACTIONS, {
    variables: {
      filter: category ? { category } : undefined,
      pagination: { limit, offset: 0 },
    },
  });

  const fetchMore = () => {
    const currentCount = data?.transactions.edges.length ?? 0;
    apolloFetchMore({
      variables: {
        filter: category ? { category } : undefined,
        pagination: { limit, offset: currentCount },
      },
    });
  };

  return {
    transactions: data?.transactions ?? null,
    isLoading: loading,
    error: error?.message ?? null,
    refetch: () => { refetch(); },
    fetchMore,
  };
}
