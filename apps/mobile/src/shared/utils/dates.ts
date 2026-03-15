const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

const SHORT_MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

/**
 * Formats a date string (YYYY-MM-DD) into a human-readable format.
 *
 * @param dateStr - ISO date string (e.g., "2026-01-15").
 * @returns Formatted date like "Jan 15, 2026".
 */
export function formatDate(dateStr: string): string {
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  if (!yearStr || !monthStr || !dayStr) return dateStr;
  const monthIndex = parseInt(monthStr, 10) - 1;
  const month = SHORT_MONTH_NAMES[monthIndex] ?? monthStr;
  return `${month} ${parseInt(dayStr, 10)}, ${yearStr}`;
}

/**
 * Returns the full month name for a month number.
 *
 * @param month - Month number (1-12).
 * @returns Full month name like "January".
 */
export function getMonthName(month: number): string {
  return MONTH_NAMES[month - 1] ?? 'Unknown';
}

/**
 * Returns the current month and year.
 */
export function getCurrentMonthYear(): { month: number; year: number } {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
}
