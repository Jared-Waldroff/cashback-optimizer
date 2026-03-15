import { AddTransactionInput, PaginationInput, TransactionFilter } from '../../types';
import { addTransaction, getTransactions } from '../../services/transaction.service';

/**
 * Resolvers for transaction queries and mutations.
 *
 * Transactions are the core data type — each represents a purchase made
 * with a specific card. The resolver enriches each transaction with
 * optimization analysis comparing actual vs. optimal cashback.
 */
export const transactionResolvers = {
  Query: {
    /**
     * Returns paginated transactions with optional filtering.
     * Default pagination: 20 items starting from offset 0.
     */
    transactions: (
      _: unknown,
      {
        filter,
        pagination,
      }: { filter?: TransactionFilter; pagination?: PaginationInput },
    ) => {
      return getTransactions(filter, pagination);
    },
  },

  Mutation: {
    /**
     * Logs a new transaction and returns it with optimization analysis.
     * The cashback amounts are computed server-side based on the card's
     * reward rules for the merchant's category.
     */
    addTransaction: (_: unknown, { input }: { input: AddTransactionInput }) => {
      return addTransaction(input);
    },
  },
};
