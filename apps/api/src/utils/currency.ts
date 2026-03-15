/**
 * Rounds a number to 2 decimal places for currency display.
 * Uses Math.round to avoid floating-point precision issues
 * (e.g., 0.1 + 0.2 = 0.30000000000000004).
 *
 * @param value - The number to round.
 * @returns The value rounded to 2 decimal places.
 */
export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Formats a number as a CAD currency string.
 *
 * @param value - The amount in dollars.
 * @returns Formatted string like "$12.50".
 */
export function formatCurrency(value: number): string {
  return `$${roundCurrency(value).toFixed(2)}`;
}
