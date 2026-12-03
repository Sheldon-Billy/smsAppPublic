// ─── Currency Formatting ──────────────────────────────────────────────────────

/**
 * Format integer cents as M-PESA Ksh display.
 * e.g. 200000 → "Ksh2,000.00"   30000 → "Ksh300.00"   6000 → "Ksh60.00"
 */
export function formatKES(cents: number): string {
  const amount = cents / 100;
  return `Ksh${amount.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format integer cents for the "Amount you can transact" field (no decimals for large amounts).
 * e.g. 49942000 → "499,420.00"
 */
export function formatTransactableAmount(cents: number): string {
  const amount = cents / 100;
  return amount.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Parse a user-entered amount string to integer cents.
 * e.g. "1,500.50" → 150050
 * Returns null for invalid input.
 */
export function parseAmountToCents(input: string): number | null {
  const cleaned = input.replace(/,/g, '').trim();
  const num = parseFloat(cleaned);
  if (isNaN(num) || !isFinite(num)) return null;
  return Math.round(num * 100);
}

// ─── Date / Time Formatting ───────────────────────────────────────────────────

/**
 * Format an ISO timestamp in M-PESA style: "26/11/26 at 9:59 AM"
 * Note: M-PESA uses 2-digit year, no leading zero on hour.
 */
export function formatMpesaDateTime(isoString: string): string {
  const d = new Date(isoString);

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(2);

  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;

  return `${day}/${month}/${yy} at ${hours}:${minutes} ${ampm}`;
}

/** Kept for backward compatibility with tests */
export function formatTransactionDateTime(isoString: string): {
  date: string;
  time: string;
  full: string;
} {
  const d = new Date(isoString);

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(2);
  const date = `${day}/${month}/${yy}`;

  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const time = `${hours}:${minutes} ${ampm}`;

  return { date, time, full: `${date} at ${time}` };
}

/**
 * Format a timestamp for inbox/conversation display.
 * - Today: "10:35 AM"
 * - This week: "Mon"
 * - Older: "28/11/26"
 */
export function formatConversationTimestamp(isoString: string): string {
  const d = new Date(isoString);
  const now = new Date();

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfToday.getDate() - startOfToday.getDay());

  if (d >= startOfToday) {
    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    if (hours === 0) hours = 12;
    return `${hours}:${minutes} ${ampm}`;
  }

  if (d >= startOfWeek) {
    return d.toLocaleDateString('en-KE', { weekday: 'short' });
  }

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(2);
  return `${day}/${month}/${yy}`;
}

/**
 * Format a date separator label for the conversation screen.
 * - Today: "Today"
 * - Yesterday: "Yesterday"
 * - This year: "Monday, 28 November"
 * - Older: "28 November 2025"
 */
export function formatDateSeparator(isoString: string): string {
  const d = new Date(isoString);
  const now = new Date();

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfToday.getDate() - 1);

  if (d >= startOfToday) return 'Today';
  if (d >= startOfYesterday) return 'Yesterday';

  if (d.getFullYear() === now.getFullYear()) {
    return d.toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  return d.toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' });
}
