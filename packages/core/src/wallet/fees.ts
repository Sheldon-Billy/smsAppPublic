import type { FeeEntry } from '../models';

// ─── Default Fee Table ────────────────────────────────────────────────────────
// All values in cents.
// transferFeeCents = Send / Pochi / Till / Other mobile money
// withdrawalFeeCents = From M-Pesa Agent (not currently used in UI but stored)

export const DEFAULT_FEES: FeeEntry[] = [
  { minCents: 100,     maxCents: 4900,    transferFeeCents: 0,   withdrawalFeeCents: 0    },
  { minCents: 5000,    maxCents: 10000,   transferFeeCents: 0,   withdrawalFeeCents: 1100 },
  { minCents: 10100,   maxCents: 50000,   transferFeeCents: 700, withdrawalFeeCents: 2900 },
  { minCents: 50100,   maxCents: 100000,  transferFeeCents: 1300, withdrawalFeeCents: 2900 },
  { minCents: 100100,  maxCents: 150000,  transferFeeCents: 2300, withdrawalFeeCents: 2900 },
  { minCents: 150100,  maxCents: 250000,  transferFeeCents: 3300, withdrawalFeeCents: 2900 },
  { minCents: 250100,  maxCents: 350000,  transferFeeCents: 5300, withdrawalFeeCents: 5200 },
  { minCents: 350100,  maxCents: 500000,  transferFeeCents: 5700, withdrawalFeeCents: 6900 },
  { minCents: 500100,  maxCents: 750000,  transferFeeCents: 7800, withdrawalFeeCents: 8700 },
  { minCents: 750100,  maxCents: 1000000, transferFeeCents: 9000, withdrawalFeeCents: 11500 },
  { minCents: 1000100, maxCents: 1500000, transferFeeCents: 10000, withdrawalFeeCents: 16700 },
  { minCents: 1500100, maxCents: 2000000, transferFeeCents: 10500, withdrawalFeeCents: 18500 },
  { minCents: 2000100, maxCents: 3500000, transferFeeCents: 10800, withdrawalFeeCents: 19700 },
  { minCents: 3500100, maxCents: 5000000, transferFeeCents: 10800, withdrawalFeeCents: 27800 },
  { minCents: 5000100, maxCents: 25000000, transferFeeCents: 10800, withdrawalFeeCents: 30900 },
];

/**
 * Calculate the transfer fee for a given amount in cents.
 * Returns 0 if no matching tier found.
 */
export function calculateFee(amountCents: number, fees: FeeEntry[]): number {
  for (const entry of fees) {
    if (amountCents >= entry.minCents && amountCents <= entry.maxCents) {
      return entry.transferFeeCents;
    }
  }
  return 0;
}

/**
 * Returns the initial wallet balance in cents.
 * KES 2,000.00 = 200000 cents.
 */
export const INITIAL_BALANCE_CENTS = 200000;
