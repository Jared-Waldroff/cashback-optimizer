/**
 * Formats a number as a Canadian dollar amount.
 *
 * @param value - Amount in dollars.
 * @param showSign - Whether to show + for positive values.
 * @returns Formatted string like "$12.50" or "+$3.20".
 */
export function formatCurrency(value: number, showSign = false): string {
  const prefix = showSign && value > 0 ? '+' : '';
  return `${prefix}$${Math.abs(value).toFixed(2)}`;
}

/**
 * Formats a percentage for display.
 *
 * @param value - Percentage value (e.g., 5.0 for 5%).
 * @returns Formatted string like "5.0%".
 */
export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}
