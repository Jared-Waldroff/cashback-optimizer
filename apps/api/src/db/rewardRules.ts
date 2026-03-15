import { RewardRule, CardType } from '../types';

/**
 * Cashback reward rules for each Neo Financial card tier.
 *
 * These rates are based on Neo Financial's published card comparison:
 * - Basic: 1% flat on everything (no category bonuses)
 * - World: 2% groceries, 1.5% gas, 1% base
 * - World Elite: 5% groceries, 4% recurring, 3% gas, 2% dining, 1% base
 * - Cathay World Elite: 4% groceries, 2% gas, 1.5% dining, 1% base
 *
 * The base rate (1%) is not stored as a rule — the optimization service
 * falls back to it when no category-specific rule exists.
 */
export const REWARD_RULES: readonly RewardRule[] = [
  // Neo World
  { cardType: 'NEO_WORLD', category: 'GROCERIES', cashbackPercent: 2.0 },
  { cardType: 'NEO_WORLD', category: 'GAS', cashbackPercent: 1.5 },

  // Neo World Elite
  { cardType: 'NEO_WORLD_ELITE', category: 'GROCERIES', cashbackPercent: 5.0 },
  { cardType: 'NEO_WORLD_ELITE', category: 'RECURRING', cashbackPercent: 4.0 },
  { cardType: 'NEO_WORLD_ELITE', category: 'GAS', cashbackPercent: 3.0 },
  { cardType: 'NEO_WORLD_ELITE', category: 'DINING', cashbackPercent: 2.0 },
  { cardType: 'NEO_WORLD_ELITE', category: 'TRAVEL', cashbackPercent: 2.0 },

  // Cathay World Elite
  { cardType: 'CATHAY_WORLD_ELITE', category: 'GROCERIES', cashbackPercent: 4.0 },
  { cardType: 'CATHAY_WORLD_ELITE', category: 'GAS', cashbackPercent: 2.0 },
  { cardType: 'CATHAY_WORLD_ELITE', category: 'DINING', cashbackPercent: 1.5 },
] as const;

/**
 * Base cashback rate for each card type. Applied when no category-specific
 * rule exists. All Neo cards offer at least 1% on uncategorized spending.
 */
export const BASE_RATES: Record<CardType, number> = {
  NEO_BASIC: 1.0,
  NEO_WORLD: 1.0,
  NEO_WORLD_ELITE: 1.0,
  CATHAY_WORLD_ELITE: 1.0,
} as const;

/**
 * Returns the base cashback rate for a card type.
 * Used as a fallback when no category-specific reward rule exists.
 */
export function getBaseRate(cardType: CardType): number {
  return BASE_RATES[cardType];
}

/**
 * Returns all reward rules for a specific card type,
 * including an implied base rate rule for the OTHER category.
 */
export function getRewardsForCard(cardType: CardType): RewardRule[] {
  const specificRules = REWARD_RULES.filter((r) => r.cardType === cardType);
  return [
    ...specificRules,
    { cardType, category: 'OTHER', cashbackPercent: getBaseRate(cardType) },
  ];
}
