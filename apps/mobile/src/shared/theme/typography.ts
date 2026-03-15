import { TextStyle } from 'react-native';

/**
 * Typography scale for the Neo Cashback Optimizer.
 * Uses system fonts for performance. Sizes follow a modular scale
 * for clear visual hierarchy between headings and body text.
 */
export const typography: Record<string, TextStyle> = {
  /** 10px — fine print, labels */
  caption: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '400',
    letterSpacing: 0.4,
  },
  /** 12px — secondary info, metadata */
  small: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    letterSpacing: 0.2,
  },
  /** 14px — standard body text */
  body: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  /** 16px — emphasized body, list items */
  bodyLarge: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
  },
  /** 18px — section headings */
  heading: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
  },
  /** 24px — screen titles */
  title: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '700',
  },
  /** 32px — hero numbers (score, totals) */
  display: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700',
  },
  /** 48px — the big optimization score number */
  displayLarge: {
    fontSize: 48,
    lineHeight: 56,
    fontWeight: '700',
  },
} as const;
