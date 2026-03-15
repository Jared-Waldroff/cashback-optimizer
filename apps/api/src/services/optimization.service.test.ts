import {
  getOptimalCard,
  calculateCashback,
  getCashbackRate,
  generateOptimizationTip,
  calculateOptimizationScore,
} from './optimization.service';
import { Card, RewardRule, Transaction } from '../types';
import { REWARD_RULES, getBaseRate } from '../db/rewardRules';

// ── Test Fixtures ─────────────────────────────────────────────

const basicCard: Card = {
  id: 'card-basic',
  cardType: 'NEO_BASIC',
  cardName: 'Neo Basic',
  isActive: true,
  rewards: [],
};

const worldCard: Card = {
  id: 'card-world',
  cardType: 'NEO_WORLD',
  cardName: 'Neo World',
  isActive: true,
  rewards: [],
};

const worldEliteCard: Card = {
  id: 'card-world-elite',
  cardType: 'NEO_WORLD_ELITE',
  cardName: 'Neo World Elite',
  isActive: true,
  rewards: [],
};

const cathayCard: Card = {
  id: 'card-cathay',
  cardType: 'CATHAY_WORLD_ELITE',
  cardName: 'Cathay World Elite',
  isActive: true,
  rewards: [],
};

const inactiveCard: Card = {
  ...worldEliteCard,
  id: 'card-inactive',
  isActive: false,
};

const allCards: readonly Card[] = [basicCard, worldCard, worldEliteCard, cathayCard];

function makeTransaction(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: 'txn-001',
    userId: 'user-1',
    merchantName: 'Test Merchant',
    category: 'GROCERIES',
    amount: 100,
    date: '2026-01-15',
    cardId: 'card-basic',
    cashbackEarned: 1.0,
    optimalCashback: 5.0,
    ...overrides,
  };
}

// ── getOptimalCard ────────────────────────────────────────────

describe('getOptimalCard', () => {
  it('returns World Elite for groceries when user has all cards', () => {
    const result = getOptimalCard(allCards, 'GROCERIES');
    expect(result.card.cardType).toBe('NEO_WORLD_ELITE');
    expect(result.cashbackPercent).toBe(5.0);
  });

  it('returns World for groceries when user lacks World Elite', () => {
    const cards = [basicCard, worldCard];
    const result = getOptimalCard(cards, 'GROCERIES');
    expect(result.card.cardType).toBe('NEO_WORLD');
    expect(result.cashbackPercent).toBe(2.0);
  });

  it('returns Basic when user only has Basic card', () => {
    const result = getOptimalCard([basicCard], 'GROCERIES');
    expect(result.card.cardType).toBe('NEO_BASIC');
    expect(result.cashbackPercent).toBe(1.0);
  });

  it('returns World Elite for recurring (4% is highest)', () => {
    const result = getOptimalCard(allCards, 'RECURRING');
    expect(result.card.cardType).toBe('NEO_WORLD_ELITE');
    expect(result.cashbackPercent).toBe(4.0);
  });

  it('returns World Elite for gas (3% vs 2% vs 1.5% vs 1%)', () => {
    const result = getOptimalCard(allCards, 'GAS');
    expect(result.card.cardType).toBe('NEO_WORLD_ELITE');
    expect(result.cashbackPercent).toBe(3.0);
  });

  it('falls back to base rate for OTHER category', () => {
    const result = getOptimalCard([basicCard], 'OTHER');
    expect(result.cashbackPercent).toBe(1.0);
  });

  it('throws when no active cards exist', () => {
    expect(() => getOptimalCard([], 'GROCERIES')).toThrow('User has no active cards');
  });

  it('ignores inactive cards', () => {
    const cards = [basicCard, inactiveCard];
    const result = getOptimalCard(cards, 'GROCERIES');
    // Should pick basic since the World Elite card is inactive
    expect(result.card.cardType).toBe('NEO_BASIC');
  });

  it('handles ties by returning first card in sorted order', () => {
    // All cards have the same base rate for OTHER
    const result = getOptimalCard(allCards, 'OTHER');
    // Should still return a valid card
    expect(result.cashbackPercent).toBe(1.0);
    expect(result.card).toBeDefined();
  });
});

// ── calculateCashback ─────────────────────────────────────────

describe('calculateCashback', () => {
  it('calculates 5% of $100 as $5.00', () => {
    expect(calculateCashback(100, 5.0)).toBe(5.0);
  });

  it('calculates 1% of $49.99 as $0.50', () => {
    expect(calculateCashback(49.99, 1.0)).toBe(0.5);
  });

  it('returns 0 for $0 amount', () => {
    expect(calculateCashback(0, 5.0)).toBe(0);
  });

  it('rounds to 2 decimal places', () => {
    // 3% of $33.33 = 0.9999, should round to 1.00
    expect(calculateCashback(33.33, 3.0)).toBe(1.0);
  });
});

// ── getCashbackRate ───────────────────────────────────────────

describe('getCashbackRate', () => {
  it('returns 5% for World Elite + GROCERIES', () => {
    expect(getCashbackRate('NEO_WORLD_ELITE', 'GROCERIES')).toBe(5.0);
  });

  it('returns 1% (base rate) for Basic + GROCERIES', () => {
    expect(getCashbackRate('NEO_BASIC', 'GROCERIES')).toBe(1.0);
  });

  it('returns base rate for unknown category combos', () => {
    expect(getCashbackRate('NEO_BASIC', 'TRAVEL')).toBe(1.0);
  });
});

// ── generateOptimizationTip ───────────────────────────────────

describe('generateOptimizationTip', () => {
  it('returns null when using the optimal card', () => {
    const tip = generateOptimizationTip(worldEliteCard, 100, 'GROCERIES', allCards);
    expect(tip).toBeNull();
  });

  it('returns a tip when a better card exists', () => {
    const tip = generateOptimizationTip(basicCard, 100, 'GROCERIES', allCards);
    expect(tip).not.toBeNull();
    expect(tip!.betterCard.cardType).toBe('NEO_WORLD_ELITE');
    expect(tip!.betterCashbackPercent).toBe(5.0);
    expect(tip!.usedCashbackPercent).toBe(1.0);
    expect(tip!.missedAmount).toBe(4.0); // $5 optimal - $1 actual
  });

  it('includes a descriptive message with card name and savings', () => {
    const tip = generateOptimizationTip(basicCard, 100, 'GROCERIES', allCards);
    expect(tip!.message).toContain('Neo World Elite');
    expect(tip!.message).toContain('5%');
    expect(tip!.message).toContain('$4.00');
  });

  it('returns null when single card user', () => {
    const tip = generateOptimizationTip(basicCard, 100, 'GROCERIES', [basicCard]);
    expect(tip).toBeNull();
  });
});

// ── calculateOptimizationScore ────────────────────────────────

describe('calculateOptimizationScore', () => {
  it('returns 100 when all transactions use optimal card', () => {
    const transactions = [
      makeTransaction({ cashbackEarned: 5.0, optimalCashback: 5.0 }),
      makeTransaction({ id: 'txn-002', cashbackEarned: 3.0, optimalCashback: 3.0 }),
    ];
    const score = calculateOptimizationScore(transactions);
    expect(score.score).toBe(100);
    expect(score.status).toBe('EXCELLENT');
    expect(score.missedCashback).toBe(0);
  });

  it('returns 50 when half the potential cashback is earned', () => {
    const transactions = [
      makeTransaction({ cashbackEarned: 1.0, optimalCashback: 2.0 }),
    ];
    const score = calculateOptimizationScore(transactions);
    expect(score.score).toBe(50);
    expect(score.status).toBe('NEEDS_ATTENTION');
  });

  it('returns EXCELLENT status for score >= 90', () => {
    const transactions = [
      makeTransaction({ cashbackEarned: 9.5, optimalCashback: 10.0 }),
    ];
    const score = calculateOptimizationScore(transactions);
    expect(score.score).toBe(95);
    expect(score.status).toBe('EXCELLENT');
  });

  it('returns GOOD status for score 70-89', () => {
    const transactions = [
      makeTransaction({ cashbackEarned: 8.0, optimalCashback: 10.0 }),
    ];
    const score = calculateOptimizationScore(transactions);
    expect(score.score).toBe(80);
    expect(score.status).toBe('GOOD');
  });

  it('returns NEEDS_ATTENTION status for score < 70', () => {
    const transactions = [
      makeTransaction({ cashbackEarned: 6.0, optimalCashback: 10.0 }),
    ];
    const score = calculateOptimizationScore(transactions);
    expect(score.score).toBe(60);
    expect(score.status).toBe('NEEDS_ATTENTION');
  });

  it('handles empty transaction list without division by zero', () => {
    const score = calculateOptimizationScore([]);
    expect(score.score).toBe(100);
    expect(score.status).toBe('EXCELLENT');
    expect(score.actualCashback).toBe(0);
    expect(score.optimalCashback).toBe(0);
  });

  it('rounds currency values to 2 decimal places', () => {
    const transactions = [
      makeTransaction({ cashbackEarned: 1.006, optimalCashback: 2.006 }),
    ];
    const score = calculateOptimizationScore(transactions);
    expect(score.actualCashback).toBe(1.01);
    expect(score.optimalCashback).toBe(2.01);
  });

  it('computes missedCashback correctly', () => {
    const transactions = [
      makeTransaction({ cashbackEarned: 3.0, optimalCashback: 5.0 }),
      makeTransaction({ id: 'txn-002', cashbackEarned: 1.0, optimalCashback: 4.0 }),
    ];
    const score = calculateOptimizationScore(transactions);
    expect(score.actualCashback).toBe(4.0);
    expect(score.optimalCashback).toBe(9.0);
    expect(score.missedCashback).toBe(5.0);
  });
});

// ── Reward Rules Data ─────────────────────────────────────────

describe('reward rules', () => {
  it('getBaseRate returns 1.0 for all card types', () => {
    expect(getBaseRate('NEO_BASIC')).toBe(1.0);
    expect(getBaseRate('NEO_WORLD')).toBe(1.0);
    expect(getBaseRate('NEO_WORLD_ELITE')).toBe(1.0);
    expect(getBaseRate('CATHAY_WORLD_ELITE')).toBe(1.0);
  });

  it('World Elite has the highest grocery rate at 5%', () => {
    const groceryRules = REWARD_RULES.filter((r) => r.category === 'GROCERIES');
    const maxRate = Math.max(...groceryRules.map((r) => r.cashbackPercent));
    expect(maxRate).toBe(5.0);
    const bestCard = groceryRules.find((r) => r.cashbackPercent === maxRate);
    expect(bestCard?.cardType).toBe('NEO_WORLD_ELITE');
  });
});
