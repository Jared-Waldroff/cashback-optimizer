import React from 'react';
import { render } from '@testing-library/react-native';
import { CardCarousel } from './CardCarousel';
import { Card } from '../../../shared/types/graphql';

const MOCK_CARDS: readonly Card[] = [
  {
    id: 'card-1',
    cardType: 'NEO_BASIC',
    cardName: 'Neo Basic',
    isActive: true,
    rewards: [
      { cardType: 'NEO_BASIC', category: 'OTHER', cashbackPercent: 1.0 },
    ],
  },
  {
    id: 'card-2',
    cardType: 'NEO_WORLD_ELITE',
    cardName: 'Neo World Elite',
    isActive: true,
    rewards: [
      { cardType: 'NEO_WORLD_ELITE', category: 'GROCERIES', cashbackPercent: 5.0 },
      { cardType: 'NEO_WORLD_ELITE', category: 'RECURRING', cashbackPercent: 4.0 },
      { cardType: 'NEO_WORLD_ELITE', category: 'GAS', cashbackPercent: 3.0 },
      { cardType: 'NEO_WORLD_ELITE', category: 'DINING', cashbackPercent: 2.0 },
      { cardType: 'NEO_WORLD_ELITE', category: 'OTHER', cashbackPercent: 1.0 },
    ],
  },
];

describe('CardCarousel', () => {
  it('renders all cards', () => {
    const { getByText } = render(<CardCarousel cards={MOCK_CARDS} />);
    expect(getByText('Neo Basic')).toBeTruthy();
    expect(getByText('Neo World Elite')).toBeTruthy();
  });

  it('displays top 3 reward categories for World Elite', () => {
    const { getByText } = render(<CardCarousel cards={MOCK_CARDS} />);
    expect(getByText('5.0%')).toBeTruthy();
    expect(getByText('4.0%')).toBeTruthy();
    expect(getByText('3.0%')).toBeTruthy();
  });

  it('shows base rate text', () => {
    const { getAllByText } = render(<CardCarousel cards={MOCK_CARDS} />);
    expect(getAllByText('1.0% on everything else').length).toBeGreaterThanOrEqual(1);
  });

  it('has accessibility labels for each card', () => {
    const { getByLabelText } = render(<CardCarousel cards={MOCK_CARDS} />);
    expect(getByLabelText('Neo Basic card')).toBeTruthy();
    expect(getByLabelText('Neo World Elite card')).toBeTruthy();
  });

  it('renders single card without errors', () => {
    const { getByText } = render(<CardCarousel cards={[MOCK_CARDS[0]]} />);
    expect(getByText('Neo Basic')).toBeTruthy();
  });

  it('matches snapshot with multiple cards', () => {
    const tree = render(<CardCarousel cards={MOCK_CARDS} />);
    expect(tree.toJSON()).toMatchSnapshot();
  });
});
