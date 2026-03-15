import React from 'react';
import { render } from '@testing-library/react-native';
import { OptimizationTip } from './OptimizationTip';
import { OptimizationTip as OptimizationTipType } from '../../../shared/types/graphql';

const MOCK_TIP: OptimizationTipType = {
  betterCard: {
    id: 'card-3',
    cardType: 'NEO_WORLD_ELITE',
    cardName: 'Neo World Elite',
    isActive: true,
    rewards: [],
  },
  betterCashbackPercent: 5.0,
  usedCashbackPercent: 2.0,
  missedAmount: 3.75,
  message: 'Use Neo World Elite for 5.0% cashback on groceries instead of Neo World at 2.0%',
};

describe('OptimizationTip', () => {
  it('displays the better card name', () => {
    const { getByText } = render(<OptimizationTip tip={MOCK_TIP} />);
    expect(getByText('Neo World Elite')).toBeTruthy();
  });

  it('displays the better cashback percentage', () => {
    const { getByText } = render(<OptimizationTip tip={MOCK_TIP} />);
    expect(getByText('(5.0%)')).toBeTruthy();
  });

  it('displays the missed amount', () => {
    const { getByText } = render(<OptimizationTip tip={MOCK_TIP} />);
    expect(getByText('You missed $3.75 on this purchase')).toBeTruthy();
  });

  it('has an accessibility label with the tip message', () => {
    const { getByLabelText } = render(<OptimizationTip tip={MOCK_TIP} />);
    expect(
      getByLabelText(
        'Use Neo World Elite for 5.0% cashback on groceries instead of Neo World at 2.0%'
      )
    ).toBeTruthy();
  });

  it('matches snapshot', () => {
    const tree = render(<OptimizationTip tip={MOCK_TIP} />);
    expect(tree.toJSON()).toMatchSnapshot();
  });
});
