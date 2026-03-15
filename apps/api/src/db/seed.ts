import { Card, MerchantCategory, Transaction, User } from '../types';
import { getRewardsForCard } from './rewardRules';
import { getOptimalCard, calculateCashback, getCashbackRate } from '../services/optimization.service';

/**
 * Generates realistic seed data for the Cashback Optimizer demo.
 *
 * Creates a user with 3 Neo cards and 150 transactions over 3 months
 * with realistic Canadian spending patterns. Approximately 40% of
 * transactions intentionally use a suboptimal card to create
 * optimization opportunities for the dashboard to highlight.
 */

// ── Demo User ────────────────────────────────────────────────

export const DEMO_USER_CARDS: Card[] = [
  {
    id: 'card-basic',
    cardType: 'NEO_BASIC',
    cardName: 'Neo Basic',
    isActive: true,
    rewards: getRewardsForCard('NEO_BASIC'),
  },
  {
    id: 'card-world',
    cardType: 'NEO_WORLD',
    cardName: 'Neo World',
    isActive: true,
    rewards: getRewardsForCard('NEO_WORLD'),
  },
  {
    id: 'card-world-elite',
    cardType: 'NEO_WORLD_ELITE',
    cardName: 'Neo World Elite',
    isActive: true,
    rewards: getRewardsForCard('NEO_WORLD_ELITE'),
  },
];

export const DEMO_USER: User = {
  id: 'user-demo',
  email: 'demo@neo.financial',
  displayName: 'Alex Chen',
  cards: DEMO_USER_CARDS,
};

// ── Merchant Data ────────────────────────────────────────────

interface MerchantTemplate {
  readonly name: string;
  readonly category: MerchantCategory;
  readonly minAmount: number;
  readonly maxAmount: number;
}

const MERCHANTS: readonly MerchantTemplate[] = [
  // Groceries — weekly shopping
  { name: 'Save-On-Foods', category: 'GROCERIES', minAmount: 60, maxAmount: 150 },
  { name: 'Costco Wholesale', category: 'GROCERIES', minAmount: 100, maxAmount: 250 },
  { name: 'Superstore', category: 'GROCERIES', minAmount: 50, maxAmount: 120 },
  { name: 'T&T Supermarket', category: 'GROCERIES', minAmount: 30, maxAmount: 80 },

  // Gas — bi-weekly
  { name: 'Shell', category: 'GAS', minAmount: 45, maxAmount: 85 },
  { name: 'Petro-Canada', category: 'GAS', minAmount: 40, maxAmount: 80 },
  { name: 'Esso', category: 'GAS', minAmount: 50, maxAmount: 90 },

  // Recurring — monthly subscriptions
  { name: 'Netflix', category: 'RECURRING', minAmount: 16.49, maxAmount: 22.99 },
  { name: 'Spotify', category: 'RECURRING', minAmount: 10.99, maxAmount: 10.99 },
  { name: 'GoodLife Fitness', category: 'RECURRING', minAmount: 54.99, maxAmount: 54.99 },
  { name: 'Rogers Wireless', category: 'RECURRING', minAmount: 75, maxAmount: 95 },
  { name: 'Shaw Internet', category: 'RECURRING', minAmount: 89, maxAmount: 89 },

  // Dining — variable frequency
  { name: 'Earls Kitchen', category: 'DINING', minAmount: 25, maxAmount: 80 },
  { name: 'Tim Hortons', category: 'DINING', minAmount: 4, maxAmount: 12 },
  { name: 'Cactus Club', category: 'DINING', minAmount: 30, maxAmount: 90 },
  { name: 'A&W', category: 'DINING', minAmount: 8, maxAmount: 20 },
  { name: 'Starbucks', category: 'DINING', minAmount: 5, maxAmount: 15 },

  // Travel
  { name: 'WestJet', category: 'TRAVEL', minAmount: 200, maxAmount: 600 },
  { name: 'Airbnb', category: 'TRAVEL', minAmount: 100, maxAmount: 350 },

  // Other
  { name: 'Amazon.ca', category: 'OTHER', minAmount: 15, maxAmount: 200 },
  { name: 'Canadian Tire', category: 'OTHER', minAmount: 20, maxAmount: 150 },
  { name: 'Best Buy', category: 'OTHER', minAmount: 30, maxAmount: 300 },
  { name: 'Shoppers Drug Mart', category: 'OTHER', minAmount: 10, maxAmount: 60 },
];

// ── Transaction Generation ───────────────────────────────────

/** Returns a random float between min and max, rounded to 2 decimal places. */
function randomAmount(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

/** Returns a random integer between min and max (inclusive). */
function randomCount(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(year: number, month: number): string {
  const maxDay = new Date(year, month, 0).getDate();
  const day = Math.floor(Math.random() * maxDay) + 1;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function pickRandom<T>(arr: readonly T[]): T {
  const item = arr[Math.floor(Math.random() * arr.length)];
  if (!item) throw new Error('Empty array');
  return item;
}

/**
 * Generates seed transactions with intentional suboptimal card usage.
 *
 * About 40% of transactions use a non-optimal card to create
 * optimization opportunities. This mirrors real user behavior —
 * many people default to one card for everything rather than
 * switching cards per category.
 */
export function generateTransactions(): Transaction[] {
  const transactions: Transaction[] = [];
  let idCounter = 1;

  // Generate ~50 transactions per month across 3 months (Jan-Mar 2026)
  const months = [
    { year: 2026, month: 1 },
    { year: 2026, month: 2 },
    { year: 2026, month: 3 },
  ];

  for (const { year, month } of months) {
    // Weekly groceries (4-5 per month)
    for (let i = 0; i < randomCount(4, 5); i++) {
      const merchant = pickRandom(MERCHANTS.filter((m) => m.category === 'GROCERIES'));
      transactions.push(createTransaction(idCounter++, merchant, year, month));
    }

    // Bi-weekly gas (2-3 per month)
    for (let i = 0; i < randomCount(2, 3); i++) {
      const merchant = pickRandom(MERCHANTS.filter((m) => m.category === 'GAS'));
      transactions.push(createTransaction(idCounter++, merchant, year, month));
    }

    // Monthly subscriptions (all recurring merchants once)
    for (const merchant of MERCHANTS.filter((m) => m.category === 'RECURRING')) {
      transactions.push(createTransaction(idCounter++, merchant, year, month));
    }

    // Dining (6-10 per month)
    for (let i = 0; i < randomCount(6, 10); i++) {
      const merchant = pickRandom(MERCHANTS.filter((m) => m.category === 'DINING'));
      transactions.push(createTransaction(idCounter++, merchant, year, month));
    }

    // Travel (0-1 per month)
    if (Math.random() > 0.6) {
      const merchant = pickRandom(MERCHANTS.filter((m) => m.category === 'TRAVEL'));
      transactions.push(createTransaction(idCounter++, merchant, year, month));
    }

    // Other (3-5 per month)
    for (let i = 0; i < randomCount(3, 5); i++) {
      const merchant = pickRandom(MERCHANTS.filter((m) => m.category === 'OTHER'));
      transactions.push(createTransaction(idCounter++, merchant, year, month));
    }
  }

  // Sort by date descending (most recent first)
  transactions.sort((a, b) => b.date.localeCompare(a.date));
  return transactions;
}

function createTransaction(
  id: number,
  merchant: MerchantTemplate,
  year: number,
  month: number,
): Transaction {
  const amount = randomAmount(merchant.minAmount, merchant.maxAmount);
  const date = randomDate(year, month);

  // ~40% chance of using a suboptimal card to create optimization opportunities
  const useSuboptimalCard = Math.random() < 0.4;

  const optimal = getOptimalCard(DEMO_USER_CARDS, merchant.category);
  let usedCard: Card;

  if (useSuboptimalCard && DEMO_USER_CARDS.length > 1) {
    // Pick a non-optimal card
    const otherCards = DEMO_USER_CARDS.filter((c) => c.id !== optimal.card.id);
    usedCard = pickRandom(otherCards);
  } else {
    usedCard = optimal.card;
  }

  const usedRate = getCashbackRate(usedCard.cardType, merchant.category);
  const optimalRate = optimal.cashbackPercent;
  const cashbackEarned = calculateCashback(amount, usedRate);
  const optimalCashback = calculateCashback(amount, optimalRate);

  return {
    id: `txn-${String(id).padStart(3, '0')}`,
    userId: DEMO_USER.id,
    merchantName: merchant.name,
    category: merchant.category,
    amount,
    date,
    cardId: usedCard.id,
    cashbackEarned,
    optimalCashback,
  };
}

// ── Data Store ───────────────────────────────────────────────

/** In-memory data store seeded with demo data. */
export const dataStore = {
  user: DEMO_USER,
  cards: DEMO_USER_CARDS,
  transactions: generateTransactions(),
};

// Allow re-seeding for tests
export function resetDataStore(): void {
  dataStore.transactions = generateTransactions();
}

if (require.main === module) {
  console.log(`Seeded ${dataStore.transactions.length} transactions`);
  console.log(`User: ${dataStore.user.displayName} (${dataStore.user.email})`);
  console.log(`Cards: ${dataStore.cards.map((c) => c.cardName).join(', ')}`);

  const { calculateOptimizationScore } = require('../services/optimization.service');
  const score = calculateOptimizationScore(dataStore.transactions);
  console.log(`Overall optimization score: ${score.score}% (${score.status})`);
  console.log(`Actual cashback: $${score.actualCashback.toFixed(2)}`);
  console.log(`Optimal cashback: $${score.optimalCashback.toFixed(2)}`);
  console.log(`Missed cashback: $${score.missedCashback.toFixed(2)}`);
}
