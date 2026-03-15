/**
 * Color palette for the Neo Cashback Optimizer.
 *
 * Inspired by Neo Financial's brand: dark navy backgrounds with
 * vibrant accent green. Status colors follow financial conventions
 * (green = good/profit, red = bad/loss, amber = caution).
 */
export const colors = {
  // Primary palette
  background: '#1A1A2E',
  surface: '#16213E',
  surfaceLight: '#0F3460',
  card: '#1E2A4A',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#A0AEC0',
  textMuted: '#718096',

  // Accent — Neo green
  accent: '#00D09C',
  accentLight: '#00E6AC',
  accentDark: '#00B386',

  // Status colors
  success: '#00D09C',
  warning: '#F6AD55',
  error: '#FC5185',
  info: '#63B3ED',

  // Card type colors
  cardBasic: '#718096',
  cardWorld: '#4299E1',
  cardWorldElite: '#9F7AEA',
  cardCathay: '#ED8936',

  // Score status colors
  scoreExcellent: '#00D09C',
  scoreGood: '#F6AD55',
  scoreNeedsAttention: '#FC5185',

  // Borders
  border: '#2D3748',
  borderLight: '#4A5568',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',
} as const;

/** Maps card types to their brand color. */
export const CARD_COLORS: Record<string, string> = {
  NEO_BASIC: colors.cardBasic,
  NEO_WORLD: colors.cardWorld,
  NEO_WORLD_ELITE: colors.cardWorldElite,
  CATHAY_WORLD_ELITE: colors.cardCathay,
};

/** Maps score status to a display color. */
export const SCORE_COLORS: Record<string, string> = {
  EXCELLENT: colors.scoreExcellent,
  GOOD: colors.scoreGood,
  NEEDS_ATTENTION: colors.scoreNeedsAttention,
};
