/**
 * Core domain types for the Neo Cashback Optimizer.
 *
 * These types model Neo Financial's credit card product line and
 * the reward structures that determine cashback rates per spending category.
 * The optimization engine uses these to compare actual vs. optimal card usage.
 */

/** Neo Financial card tiers, ordered by reward potential. */
export type CardType = 'NEO_BASIC' | 'NEO_WORLD' | 'NEO_WORLD_ELITE' | 'CATHAY_WORLD_ELITE';

/** Merchant spending categories that map to different cashback rates. */
export type MerchantCategory =
  | 'GROCERIES'
  | 'GAS'
  | 'RECURRING'
  | 'DINING'
  | 'TRAVEL'
  | 'OTHER';

/** Optimization score status thresholds. */
export type ScoreStatus = 'EXCELLENT' | 'GOOD' | 'NEEDS_ATTENTION';

/** Human-readable display names for each card type. */
export const CARD_DISPLAY_NAMES: Record<CardType, string> = {
  NEO_BASIC: 'Neo Basic',
  NEO_WORLD: 'Neo World',
  NEO_WORLD_ELITE: 'Neo World Elite',
  CATHAY_WORLD_ELITE: 'Cathay World Elite',
} as const;

/** Human-readable display names for spending categories. */
export const CATEGORY_DISPLAY_NAMES: Record<MerchantCategory, string> = {
  GROCERIES: 'Groceries',
  GAS: 'Gas',
  RECURRING: 'Recurring',
  DINING: 'Dining',
  TRAVEL: 'Travel',
  OTHER: 'Other',
} as const;

export interface User {
  readonly id: string;
  readonly email: string;
  readonly displayName: string;
  readonly cards: readonly Card[];
}

export interface Card {
  readonly id: string;
  readonly cardType: CardType;
  readonly cardName: string;
  readonly isActive: boolean;
  readonly rewards: readonly RewardRule[];
}

/**
 * A reward rule maps a card type + spending category to a cashback percentage.
 * If no specific rule exists for a category, the card's base rate applies.
 */
export interface RewardRule {
  readonly cardType: CardType;
  readonly category: MerchantCategory;
  readonly cashbackPercent: number;
}

export interface Transaction {
  readonly id: string;
  readonly userId: string;
  readonly merchantName: string;
  readonly category: MerchantCategory;
  readonly amount: number;
  readonly date: string;
  readonly cardId: string;
  readonly cashbackEarned: number;
  readonly optimalCashback: number;
}

export interface TransactionWithCard extends Transaction {
  readonly card: Card;
  readonly optimizationTip: OptimizationTip | null;
}

export interface OptimizationTip {
  readonly betterCard: Card;
  readonly betterCashbackPercent: number;
  readonly usedCashbackPercent: number;
  readonly missedAmount: number;
  readonly message: string;
}

export interface OptimizationScore {
  readonly score: number;
  readonly actualCashback: number;
  readonly optimalCashback: number;
  readonly missedCashback: number;
  readonly status: ScoreStatus;
}

export interface CategorySummary {
  readonly category: MerchantCategory;
  readonly totalSpent: number;
  readonly actualCashback: number;
  readonly optimalCashback: number;
  readonly transactionCount: number;
}

export interface MonthlySummary {
  readonly month: number;
  readonly year: number;
  readonly totalSpent: number;
  readonly actualCashback: number;
  readonly optimalCashback: number;
  readonly missedCashback: number;
  readonly categories: readonly CategorySummary[];
  readonly optimizationScore: OptimizationScore;
}

export interface TransactionFilter {
  readonly category?: MerchantCategory;
  readonly startDate?: string;
  readonly endDate?: string;
}

export interface PaginationInput {
  readonly limit: number;
  readonly offset: number;
}

export interface TransactionConnection {
  readonly edges: readonly TransactionWithCard[];
  readonly totalCount: number;
  readonly hasMore: boolean;
}

export interface AddTransactionInput {
  readonly merchantName: string;
  readonly category: MerchantCategory;
  readonly amount: number;
  readonly date: string;
  readonly cardId: string;
}

/**
 * Result of the getOptimalCard function.
 * Contains the recommended card and its cashback rate for a given category.
 */
export interface OptimalCardResult {
  readonly card: Card;
  readonly cashbackPercent: number;
}
