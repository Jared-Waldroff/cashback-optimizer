import { getMonthlySummary } from '../../services/transaction.service';
import { calculateOptimizationScore } from '../../services/optimization.service';
import { dataStore } from '../../db/seed';

/**
 * Resolvers for reporting and analytics queries.
 *
 * Provides monthly spending breakdowns and optimization scoring
 * to help users understand their cashback performance over time.
 */
export const reportResolvers = {
  Query: {
    /**
     * Returns a monthly spending summary with category breakdowns.
     * Each category shows actual vs. optimal cashback and transaction count.
     */
    monthlySummary: (_: unknown, { month, year }: { month: number; year: number }) => {
      if (month < 1 || month > 12) {
        throw new Error('Month must be between 1 and 12');
      }
      if (year < 2020 || year > 2030) {
        throw new Error('Year must be between 2020 and 2030');
      }
      return getMonthlySummary(month, year);
    },

    /**
     * Returns the optimization score for a given month.
     * Score = (actual cashback / optimal cashback) * 100.
     */
    optimizationScore: (_: unknown, { month, year }: { month: number; year: number }) => {
      if (month < 1 || month > 12) {
        throw new Error('Month must be between 1 and 12');
      }
      if (year < 2020 || year > 2030) {
        throw new Error('Year must be between 2020 and 2030');
      }
      const monthStr = String(month).padStart(2, '0');
      const prefix = `${year}-${monthStr}`;
      const monthTransactions = dataStore.transactions.filter((t) => t.date.startsWith(prefix));
      return calculateOptimizationScore(monthTransactions);
    },
  },
};
