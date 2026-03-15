import {
  AddTransactionInput,
  CategorySummary,
  MerchantCategory,
  MonthlySummary,
  Transaction,
  TransactionConnection,
  TransactionFilter,
  TransactionWithCard,
  PaginationInput,
} from '../types';
import { dataStore } from '../db/seed';
import {
  calculateCashback,
  calculateOptimizationScore,
  generateOptimizationTip,
  getCashbackRate,
  getOptimalCard,
} from './optimization.service';
import { roundCurrency } from '../utils/currency';

/**
 * Service for managing transactions and computing spending analytics.
 *
 * Handles transaction retrieval with filtering/pagination,
 * new transaction creation with automatic cashback calculation,
 * and monthly spending summaries with category breakdowns.
 */

/**
 * Retrieves paginated transactions with optional category and date filtering.
 * Each transaction is enriched with its card details and optimization tip.
 *
 * @param filter - Optional filters for category and date range.
 * @param pagination - Limit and offset for pagination.
 * @returns Paginated transaction list with card and optimization data.
 */
export function getTransactions(
  filter?: TransactionFilter,
  pagination?: PaginationInput,
): TransactionConnection {
  let filtered = [...dataStore.transactions];

  if (filter?.category) {
    filtered = filtered.filter((t) => t.category === filter.category);
  }
  if (filter?.startDate) {
    filtered = filtered.filter((t) => t.date >= filter.startDate!);
  }
  if (filter?.endDate) {
    filtered = filtered.filter((t) => t.date <= filter.endDate!);
  }

  const totalCount = filtered.length;
  const limit = pagination?.limit ?? 20;
  const offset = pagination?.offset ?? 0;
  const page = filtered.slice(offset, offset + limit);

  const edges = page.map(enrichTransaction);

  return {
    edges,
    totalCount,
    hasMore: offset + limit < totalCount,
  };
}

/**
 * Adds a new transaction, computes cashback, and returns the enriched result.
 * The optimization tip is generated to show if a better card existed.
 *
 * @param input - The transaction data from the user.
 * @returns The created transaction with card info and optimization analysis.
 */
export function addTransaction(input: AddTransactionInput): TransactionWithCard {
  const card = dataStore.cards.find((c) => c.id === input.cardId);
  if (!card) {
    throw new Error(`Card not found: ${input.cardId}`);
  }

  const usedRate = getCashbackRate(card.cardType, input.category);
  const optimal = getOptimalCard(dataStore.cards, input.category);
  const cashbackEarned = calculateCashback(input.amount, usedRate);
  const optimalCashback = calculateCashback(input.amount, optimal.cashbackPercent);

  const transaction: Transaction = {
    id: `txn-${String(dataStore.transactions.length + 1).padStart(3, '0')}`,
    userId: dataStore.user.id,
    merchantName: input.merchantName,
    category: input.category,
    amount: input.amount,
    date: input.date,
    cardId: input.cardId,
    cashbackEarned,
    optimalCashback,
  };

  dataStore.transactions.unshift(transaction);
  return enrichTransaction(transaction);
}

/**
 * Computes a monthly spending summary grouped by category.
 * Includes actual vs. optimal cashback for each category and overall.
 *
 * @param month - Month number (1-12).
 * @param year - Four-digit year.
 * @returns Monthly summary with category breakdowns and optimization score.
 */
export function getMonthlySummary(month: number, year: number): MonthlySummary {
  const monthStr = String(month).padStart(2, '0');
  const prefix = `${year}-${monthStr}`;

  const monthTransactions = dataStore.transactions.filter((t) => t.date.startsWith(prefix));

  const categoryMap = new Map<MerchantCategory, Transaction[]>();
  for (const t of monthTransactions) {
    const existing = categoryMap.get(t.category) ?? [];
    existing.push(t);
    categoryMap.set(t.category, existing);
  }

  const categories: CategorySummary[] = Array.from(categoryMap.entries()).map(
    ([category, transactions]) => ({
      category,
      totalSpent: roundCurrency(transactions.reduce((sum, t) => sum + t.amount, 0)),
      actualCashback: roundCurrency(transactions.reduce((sum, t) => sum + t.cashbackEarned, 0)),
      optimalCashback: roundCurrency(transactions.reduce((sum, t) => sum + t.optimalCashback, 0)),
      transactionCount: transactions.length,
    }),
  );

  const totalSpent = roundCurrency(monthTransactions.reduce((sum, t) => sum + t.amount, 0));
  const actualCashback = roundCurrency(
    monthTransactions.reduce((sum, t) => sum + t.cashbackEarned, 0),
  );
  const optimalCashback = roundCurrency(
    monthTransactions.reduce((sum, t) => sum + t.optimalCashback, 0),
  );
  const optimizationScore = calculateOptimizationScore(monthTransactions);

  return {
    month,
    year,
    totalSpent,
    actualCashback,
    optimalCashback,
    missedCashback: roundCurrency(optimalCashback - actualCashback),
    categories,
    optimizationScore,
  };
}

/**
 * Enriches a raw transaction with its card details and an optimization tip.
 * This is used to transform stored transactions into the full GraphQL response shape.
 */
function enrichTransaction(transaction: Transaction): TransactionWithCard {
  const card = dataStore.cards.find((c) => c.id === transaction.cardId);
  if (!card) {
    throw new Error(`Card not found for transaction: ${transaction.id}`);
  }

  const tip = generateOptimizationTip(
    card,
    transaction.amount,
    transaction.category,
    dataStore.cards,
  );

  return {
    ...transaction,
    card,
    optimizationTip: tip,
  };
}
