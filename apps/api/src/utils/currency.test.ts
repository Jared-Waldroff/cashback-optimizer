import { roundCurrency, formatCurrency } from './currency';

describe('roundCurrency', () => {
  it('rounds to 2 decimal places', () => {
    expect(roundCurrency(12.345)).toBe(12.35);
    expect(roundCurrency(12.344)).toBe(12.34);
  });

  it('handles floating-point precision issues (0.1 + 0.2)', () => {
    // 0.1 + 0.2 = 0.30000000000000004 in JavaScript
    expect(roundCurrency(0.1 + 0.2)).toBe(0.3);
  });

  it('returns 0 for zero input', () => {
    expect(roundCurrency(0)).toBe(0);
  });

  it('handles negative values', () => {
    expect(roundCurrency(-5.678)).toBe(-5.68);
  });

  it('handles already-rounded values without changing them', () => {
    expect(roundCurrency(10.5)).toBe(10.5);
    expect(roundCurrency(25)).toBe(25);
  });

  it('handles very small cashback amounts', () => {
    expect(roundCurrency(0.001)).toBe(0);
    expect(roundCurrency(0.005)).toBe(0.01);
  });

  it('handles large transaction amounts', () => {
    expect(roundCurrency(99999.999)).toBe(100000);
    expect(roundCurrency(1234.561)).toBe(1234.56);
  });
});

describe('formatCurrency', () => {
  it('formats as CAD with dollar sign and 2 decimal places', () => {
    expect(formatCurrency(12.5)).toBe('$12.50');
  });

  it('formats zero correctly', () => {
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('formats whole numbers with .00', () => {
    expect(formatCurrency(100)).toBe('$100.00');
  });

  it('rounds before formatting', () => {
    expect(formatCurrency(9.999)).toBe('$10.00');
  });

  it('handles small cashback values', () => {
    expect(formatCurrency(0.05)).toBe('$0.05');
  });
});
