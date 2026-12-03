// ─── ID Generation ────────────────────────────────────────────────────────────

function randomAlphanumeric(length: number, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Generate a unique message/conversation/transaction ID.
 */
export function generateId(prefix = 'id'): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = randomAlphanumeric(6);
  return `${prefix}_${ts}_${rand}`;
}

/**
 * Generate an M-PESA-style transaction reference.
 *
 * Real M-PESA references follow a pattern like:  UKQEK3HCG0  UKPIT37Q8J
 * They are 10 characters: 2 uppercase letters + 2 uppercase letters/digits
 * + 2 digits + 4 alphanumeric characters.
 * Observed prefix is always "UK", followed by 8 alphanumeric chars.
 *
 * We reproduce the same visual pattern exactly:
 *   "UK" + 8 uppercase alphanumeric characters = 10 chars total
 *
 * Examples:  UKQEK3HCG0  UKPEK3EG89  UKOEK37MAV  UKPIT37Q8J
 */
export function generateTransactionReference(): string {
  return 'UK' + randomAlphanumeric(8);
}

/**
 * Returns the current ISO timestamp.
 */
export function nowISO(): string {
  return new Date().toISOString();
}

/**
 * Clamp a number between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Check whether two ISO date strings fall on the same calendar day (local time).
 */
export function isSameDay(isoA: string, isoB: string): boolean {
  const a = new Date(isoA);
  const b = new Date(isoB);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
