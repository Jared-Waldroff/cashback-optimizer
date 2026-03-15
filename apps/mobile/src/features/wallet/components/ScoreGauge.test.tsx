import React from 'react';
import { render } from '@testing-library/react-native';
import { ScoreGauge } from './ScoreGauge';
import { OptimizationScore } from '../../../shared/types/graphql';

const makeScore = (overrides: Partial<OptimizationScore> = {}): OptimizationScore => ({
  score: 85,
  actualCashback: 42.5,
  optimalCashback: 50.0,
  missedCashback: 7.5,
  status: 'GOOD',
  ...overrides,
});

describe('ScoreGauge', () => {
  it('renders the score number', () => {
    const { getByText } = render(<ScoreGauge score={makeScore({ score: 92 })} />);
    expect(getByText('92')).toBeTruthy();
  });

  it('renders EXCELLENT status label', () => {
    const { getByText } = render(
      <ScoreGauge score={makeScore({ status: 'EXCELLENT', score: 95 })} />
    );
    expect(getByText('Excellent')).toBeTruthy();
  });

  it('renders GOOD status label', () => {
    const { getByText } = render(
      <ScoreGauge score={makeScore({ status: 'GOOD', score: 80 })} />
    );
    expect(getByText('Good')).toBeTruthy();
  });

  it('renders NEEDS_ATTENTION status label', () => {
    const { getByText } = render(
      <ScoreGauge score={makeScore({ status: 'NEEDS_ATTENTION', score: 55 })} />
    );
    expect(getByText('Needs Attention')).toBeTruthy();
  });

  it('displays cashback summary values', () => {
    const { getByText } = render(
      <ScoreGauge
        score={makeScore({
          actualCashback: 42.5,
          missedCashback: 7.5,
          optimalCashback: 50.0,
        })}
      />
    );
    expect(getByText('$42.50')).toBeTruthy();
    expect(getByText('$7.50')).toBeTruthy();
    expect(getByText('$50.00')).toBeTruthy();
  });

  it('has an accessibility label with the score value', () => {
    const { getByLabelText } = render(<ScoreGauge score={makeScore({ score: 73 })} />);
    expect(getByLabelText('Optimization score: 73%')).toBeTruthy();
  });

  it('matches snapshot for EXCELLENT state', () => {
    const tree = render(
      <ScoreGauge
        score={makeScore({
          score: 98,
          status: 'EXCELLENT',
          actualCashback: 49.0,
          optimalCashback: 50.0,
          missedCashback: 1.0,
        })}
      />
    );
    expect(tree.toJSON()).toMatchSnapshot();
  });

  it('matches snapshot for NEEDS_ATTENTION state', () => {
    const tree = render(
      <ScoreGauge
        score={makeScore({
          score: 45,
          status: 'NEEDS_ATTENTION',
          actualCashback: 22.5,
          optimalCashback: 50.0,
          missedCashback: 27.5,
        })}
      />
    );
    expect(tree.toJSON()).toMatchSnapshot();
  });
});
