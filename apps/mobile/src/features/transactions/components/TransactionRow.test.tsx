import React from 'react';
import { render } from '@testing-library/react-native';
import { TransactionRow } from './TransactionRow';
import { TransactionWithCard } from '../../../shared/types/graphql';

const MOCK_CARD = {
  id: 'card-1',
  cardType: 'NEO_WORLD' as const,
  cardName: 'Neo World',
  isActive: true,
  rewards: [],
};

const MOCK_BETTER_CARD = {
  id: 'card-2',
  cardType: 'NEO_WORLD_ELITE' as const,
  cardName: 'Neo World Elite',
  isActive: true,
  rewards: [],
};

const makeTransaction = (
  overrides: Partial<TransactionWithCard> = {}
): TransactionWithCard => ({
  id: 'txn-1',
  merchantName: 'Save-On-Foods',
  category: 'GROCERIES',
  amount: 125.5,
  date: '2026-01-15',
  card: MOCK_CARD,
  cashbackEarned: 2.51,
  optimalCashback: 6.28,
  optimizationTip: null,
  ...overrides,
});

describe('TransactionRow', () => {
  it('renders merchant name and amount', () => {
    const { getByText } = render(
      <TransactionRow transaction={makeTransaction()} showTip={false} />
    );
    expect(getByText('Save-On-Foods')).toBeTruthy();
    expect(getByText('$125.50')).toBeTruthy();
  });

  it('renders cashback earned', () => {
    const { getByText } = render(
      <TransactionRow transaction={makeTransaction()} showTip={false} />
    );
    expect(getByText('+$2.51')).toBeTruthy();
  });

  it('shows the card name badge', () => {
    const { getByText } = render(
      <TransactionRow transaction={makeTransaction()} showTip={false} />
    );
    expect(getByText('Neo World')).toBeTruthy();
  });

  it('renders optimization tip when showTip is true and tip exists', () => {
    const transaction = makeTransaction({
      optimizationTip: {
        betterCard: MOCK_BETTER_CARD,
        betterCashbackPercent: 5.0,
        usedCashbackPercent: 2.0,
        missedAmount: 3.77,
        message: 'Use Neo World Elite for groceries',
      },
    });
    const { getByText } = render(
      <TransactionRow transaction={transaction} showTip={true} />
    );
    expect(getByText('Neo World Elite')).toBeTruthy();
  });

  it('does not render optimization tip when showTip is false', () => {
    const transaction = makeTransaction({
      optimizationTip: {
        betterCard: MOCK_BETTER_CARD,
        betterCashbackPercent: 5.0,
        usedCashbackPercent: 2.0,
        missedAmount: 3.77,
        message: 'Use Neo World Elite for groceries',
      },
    });
    const { queryByText } = render(
      <TransactionRow transaction={transaction} showTip={false} />
    );
    // The "Better option:" label from OptimizationTip should not appear
    expect(queryByText('Better option:')).toBeNull();
  });

  it('displays correct category icon for groceries', () => {
    const { getByText } = render(
      <TransactionRow transaction={makeTransaction({ category: 'GROCERIES' })} showTip={false} />
    );
    expect(getByText('🛒')).toBeTruthy();
  });

  it('matches snapshot without optimization tip', () => {
    const tree = render(
      <TransactionRow transaction={makeTransaction()} showTip={false} />
    );
    expect(tree.toJSON()).toMatchSnapshot();
  });

  it('matches snapshot with optimization tip', () => {
    const transaction = makeTransaction({
      optimizationTip: {
        betterCard: MOCK_BETTER_CARD,
        betterCashbackPercent: 5.0,
        usedCashbackPercent: 2.0,
        missedAmount: 3.77,
        message: 'Use Neo World Elite for groceries',
      },
    });
    const tree = render(
      <TransactionRow transaction={transaction} showTip={true} />
    );
    expect(tree.toJSON()).toMatchSnapshot();
  });
});
