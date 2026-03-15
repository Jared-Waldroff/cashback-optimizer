import {
  Card,
  MerchantCategory,
  OptimalCardResult,
  OptimizationScore,
  OptimizationTip,
  RewardRule,
  ScoreStatus,
  Transaction,
  CARD_DISPLAY_NAMES,
} from '../types';
import { getBaseRate, REWARD_RULES } from '../db/rewardRules';
import { roundCurrency } from '../utils/currency';

/**
 * Core business logic for cashback optimization.
 *
 * Neo offers different cashback rates on different card tiers:
 * - Basic: 1% on everything
 * - World: 2% groceries, 1.5% gas, 1% other
 * - World Elite: 5% groceries, 4% recurring, 3% gas, 2% dining, 1% other
 * - Cathay World Elite: 4% groceries, 2% gas, 1.5% dining, 1% other
 *
 * This service determines the optimal card for any purchase
 * and calculates how much cashback is being missed.
 */

/**
 * Returns the card that earns the most cashback for a given category.
 *
 * Algorithm:
 * 1. Filter to only the user's active cards
 * 2. For each card, look up the cashback rate for the given category
 * 3. If a card has no specific rate for the category, use its base rate (1%)
 * 4. Return the card with the highest rate
 *
 * Edge cases:
 * - Single card: returns that card (no optimization possible)
 * - Unknown category: all cards use base rate, returns highest base rate
 * - No active cards: throws Error
 *
 * @param userCards - The user's cards (active and inactive).
 * @param category - The merchant's spending category.
 * @param rewardRules - All reward rules for all card types.
 * @returns The optimal card and its cashback percentage for this category.
 *
 * @example
 * const result = getOptimalCard(myCards, 'GROCERIES', rules);
 * // { card: worldEliteCard, cashbackPercent: 5.0 }
 */
export function getOptimalCard(
  userCards: readonly Card[],
  category: MerchantCategory,
  rewardRules: readonly RewardRule[] = REWARD_RULES,
): OptimalCardResult {
  const activeCards = userCards.filter((card) => card.isActive);

  if (activeCards.length === 0) {
    throw new Error('User has no active cards');
  }

  const candidates = activeCards.map((card) => {
    const rule = rewardRules.find(
      (r) => r.cardType === card.cardType && r.category === category,
    );
    // Fall back to base rate if no specific rule exists for this category.
    const cashbackPercent = rule?.cashbackPercent ?? getBaseRate(card.cardType);
    return { card, cashbackPercent };
  });

  // Sort descending by cashback rate. Stable sort preserves card order for ties.
  candidates.sort((a, b) => b.cashbackPercent - a.cashbackPercent);

  const best = candidates[0];
  if (!best) {
    throw new Error('No candidates found');
  }

  return {
    card: best.card,
    cashbackPercent: best.cashbackPercent,
  };
}

/**
 * Calculates the cashback earned for a transaction amount at a given rate.
 *
 * @param amount - The transaction amount in dollars.
 * @param cashbackPercent - The cashback rate as a percentage (e.g., 5.0 for 5%).
 * @returns The cashback amount rounded to 2 decimal places.
 */
export function calculateCashback(amount: number, cashbackPercent: number): number {
  return roundCurrency((amount * cashbackPercent) / 100);
}

/**
 * Gets the cashback rate for a specific card and category combination.
 *
 * @param cardType - The card type to look up.
 * @param category - The spending category.
 * @param rewardRules - The reward rules to search.
 * @returns The cashback percentage for this card/category pair.
 */
export function getCashbackRate(
  cardType: Card['cardType'],
  category: MerchantCategory,
  rewardRules: readonly RewardRule[] = REWARD_RULES,
): number {
  const rule = rewardRules.find(
    (r) => r.cardType === cardType && r.category === category,
  );
  return rule?.cashbackPercent ?? getBaseRate(cardType);
}

/**
 * Generates an optimization tip for a transaction if a better card exists.
 *
 * Returns null if the user already used the optimal card, indicating
 * no improvement is possible for this transaction.
 *
 * @param usedCard - The card actually used for this transaction.
 * @param amount - The transaction amount.
 * @param category - The merchant's spending category.
 * @param userCards - All of the user's cards.
 * @returns An optimization tip if a better card exists, null otherwise.
 */
export function generateOptimizationTip(
  usedCard: Card,
  amount: number,
  category: MerchantCategory,
  userCards: readonly Card[],
): OptimizationTip | null {
  const optimal = getOptimalCard(userCards, category);
  const usedRate = getCashbackRate(usedCard.cardType, category);
  const optimalRate = optimal.cashbackPercent;

  // No improvement possible — user already used the best card.
  if (optimal.card.id === usedCard.id || optimalRate <= usedRate) {
    return null;
  }

  const actualCashback = calculateCashback(amount, usedRate);
  const optimalCashback = calculateCashback(amount, optimalRate);
  const missed = roundCurrency(optimalCashback - actualCashback);

  return {
    betterCard: optimal.card,
    betterCashbackPercent: optimalRate,
    usedCashbackPercent: usedRate,
    missedAmount: missed,
    message: `Use your ${CARD_DISPLAY_NAMES[optimal.card.cardType]} for ${category.toLowerCase()} to earn ${optimalRate}% instead of ${usedRate}% — you missed $${missed.toFixed(2)} on this purchase.`,
  };
}

/**
 * Calculates the optimization score for a set of transactions.
 * Score = (sum of actual cashback / sum of optimal cashback) * 100.
 *
 * A score of 100 means every transaction used the best possible card.
 * A score of 50 means the user earned half of what they could have.
 *
 * @param transactions - Transactions with pre-calculated cashback fields.
 * @returns The optimization score with actual/optimal totals and status.
 */
export function calculateOptimizationScore(
  transactions: readonly Transaction[],
): OptimizationScore {
  const actualTotal = transactions.reduce((sum, t) => sum + t.cashbackEarned, 0);
  const optimalTotal = transactions.reduce((sum, t) => sum + t.optimalCashback, 0);

  // Avoid division by zero if there are no transactions or all amounts are $0.
  if (optimalTotal === 0) {
    return {
      score: 100,
      actualCashback: 0,
      optimalCashback: 0,
      missedCashback: 0,
      status: 'EXCELLENT',
    };
  }

  // Use Math.floor to avoid promoting scores at the boundary (e.g., 89.6% should be GOOD, not EXCELLENT).
  const score = Math.floor((actualTotal / optimalTotal) * 100);
  const status: ScoreStatus =
    score >= 90 ? 'EXCELLENT' : score >= 70 ? 'GOOD' : 'NEEDS_ATTENTION';

  return {
    score,
    actualCashback: roundCurrency(actualTotal),
    optimalCashback: roundCurrency(optimalTotal),
    missedCashback: roundCurrency(optimalTotal - actualTotal),
    status,
  };
}
