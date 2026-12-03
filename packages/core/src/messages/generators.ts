import type { Transaction } from '../models';
import { formatKES, formatMpesaDateTime, formatTransactableAmount } from '../formatting';

// ─── Sender Identity ──────────────────────────────────────────────────────────
// The wallet sender name as it appears in the SMS inbox.
export const WALLET_NAME = 'MPESA';
export const WALLET_SENDER_ID = 'wallet_mpesa';

// ─── Helper: short Safaricom-style links ─────────────────────────────────────
// Two pools, alternated to match the real message variety observed.
const BALANCE_LINKS = [
  'https://saf.cx/kWQpy',
  'https://saf.cx/iqIzU',
  'https://saf.cx/kWQpy',
  'https://saf.cx/iqIzU',
];
const INVEST_LINKS = [
  'https://saf.cx/cF6ir',
];

// Deterministic pick based on reference last char code — avoids randomness in tests.
function pickBalanceLink(ref: string): string {
  const idx = ref.charCodeAt(ref.length - 1) % BALANCE_LINKS.length;
  return BALANCE_LINKS[idx];
}

function pickInvestLink(): string {
  return INVEST_LINKS[0];
}

// ─── Daily transactable amount ────────────────────────────────────────────────
// M-PESA messages show "Amount you can transact within the day is X".
// We start from 500,000.00 (KES limit) and subtract the sent amount + fee.
// Internally we keep this simple: start from 50000000 cents (KES 500,000),
// subtract amountCents + feeCents.
const DAILY_LIMIT_CENTS = 50000000; // KES 500,000

function computeTransactable(tx: Transaction): string {
  const remaining = DAILY_LIMIT_CENTS - tx.amountCents - tx.feeCents;
  return formatTransactableAmount(Math.max(remaining, 0));
}

// ─── Message Generators ───────────────────────────────────────────────────────

export function generateTransactionMessage(tx: Transaction): string {
  const datetime = formatMpesaDateTime(tx.timestamp);
  const bal = formatKES(tx.balanceAfter);
  const ref = tx.reference;
  const amount = formatKES(tx.amountCents);
  const fee = formatKES(tx.feeCents);
  const link = pickBalanceLink(ref);

  switch (tx.type) {

    // ── Send Money ────────────────────────────────────────────────────────────
    // UKPEK3EG89 Confirmed. Ksh200.00 sent to VINCENT  OKOTH 0114168625 on 25/11/26 at 5:32 PM.
    // New M-PESA balance is Ksh856.46. Transaction cost, Ksh7.00.
    // Amount you can transact within the day is 499,580.00. See all your balances now https://saf.cx/iqIzU
    case 'send_money':
      return `${ref} Confirmed. ${amount} sent to ${tx.recipientName} ${tx.recipientPhone} on ${datetime}. New M-PESA balance is ${bal}. Transaction cost, ${fee}. Amount you can transact within the day is ${computeTransactable(tx)}. See all your balances now ${link}`;

    // ── Pochi la Biashara ─────────────────────────────────────────────────────
    // UKQEK3H3II Confirmed. Ksh60.00 sent to MARK  MAKONJIO on 26/11/26 at 9:26 AM.
    // New M-PESA balance is Ksh101.46. Transaction cost, Ksh0.00.
    // Amount you can transact within the day is 499,720.00. See all your balances now https://saf.cx/kWQpy
    case 'pochi':
      return `${ref} Confirmed. ${amount} sent to ${tx.businessName} on ${datetime}. New M-PESA balance is ${bal}. Transaction cost, ${fee}. Amount you can transact within the day is ${computeTransactable(tx)}. See all your balances now ${link}`;

    // ── Paybill ───────────────────────────────────────────────────────────────
    // Pattern follows send money but includes account reference.
    case 'paybill':
      return `${ref} Confirmed. ${amount} sent to ${tx.businessName} account ${tx.accountNumber} on ${datetime}. New M-PESA balance is ${bal}. Transaction cost, ${fee}. Amount you can transact within the day is ${computeTransactable(tx)}. See all your balances now ${link}`;

    // ── Buy Goods / Till ──────────────────────────────────────────────────────
    // UKNEK36UVJ Confirmed. Ksh685.00 paid to CLEANSHELF RONGAI FRESHMARKET. on 23/11/26 at 9:40 PM.
    // New M-PESA balance is Ksh1,000.46. Transaction cost, Ksh0.00.
    // Amount you can transact within the day is 497,535.55. See all your balances now https://saf.cx/kWQpy
    case 'buy_goods':
      return `${ref} Confirmed. ${amount} paid to ${tx.merchantName}. on ${datetime}. New M-PESA balance is ${bal}. Transaction cost, ${fee}. Amount you can transact within the day is ${computeTransactable(tx)}. See all your balances now ${link}`;

    // ── Receive Money ─────────────────────────────────────────────────────────
    // UKPIT37Q8J Confirmed.You have received Ksh600.00 from Comfortine  Olunga 0796***545 on 25/11/26 at 12:59 PM
    // New M-PESA balance is Ksh1,063.46. Invest & earn daily interest with ZIIDI on https://saf.cx/cF6ir
    case 'receive_money': {
      const maskedPhone = maskPhone(tx.senderPhone ?? '');
      return `${ref} Confirmed.You have received ${amount} from ${tx.senderName} ${maskedPhone} on ${datetime} New M-PESA balance is ${bal}. Invest & earn daily interest with ZIIDI on ${pickInvestLink()}`;
    }

    // ── Update Balance (same as receive) ─────────────────────────────────────
    // UKN6F32PW7 Confirmed.You have received Ksh2,500.00 from SAMUEL  MWAMBA 0703***376 on 23/11/26 at 3:48 PM
    // New M-PESA balance is Ksh2,563.46. Invest & earn daily interest with ZIIDI on https://saf.cx/cF6ir
    case 'update_balance': {
      const maskedPhone = maskPhone(tx.senderPhone ?? '');
      return `${ref} Confirmed.You have received ${amount} from ${tx.senderName} ${maskedPhone} on ${datetime} New M-PESA balance is ${bal}. Invest & earn daily interest with ZIIDI on ${pickInvestLink()}`;
    }

    default: {
      const _exhaustive: never = tx.type;
      return '';
    }
  }
}

// ─── Phone masking ────────────────────────────────────────────────────────────
// M-PESA masks the middle digits: 0796***545
function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7) return phone;
  // Show first 4 and last 3 digits
  return digits.slice(0, 4) + '***' + digits.slice(-3);
}
