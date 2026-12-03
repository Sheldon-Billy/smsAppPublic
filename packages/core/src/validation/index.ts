import type { TransactionInput, FeeEntry } from '../models';

// ─── Amount Validation ────────────────────────────────────────────────────────

export interface AmountValidationResult {
  valid: boolean;
  error?: string;
}

export function validateAmountCents(cents: number): AmountValidationResult {
  if (!Number.isFinite(cents)) return { valid: false, error: 'Enter a valid amount.' };
  if (cents <= 0) return { valid: false, error: 'Amount must be greater than zero.' };
  if (cents < 1) return { valid: false, error: 'Minimum amount is Ksh0.01.' };
  if (cents > 25000000) return { valid: false, error: 'Amount exceeds the maximum allowed.' };
  return { valid: true };
}

// ─── Field Validation ─────────────────────────────────────────────────────────

export interface FieldValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateTransactionInput(input: TransactionInput): FieldValidationResult {
  const errors: Record<string, string> = {};

  const amtCheck = validateAmountCents(input.amountCents);
  if (!amtCheck.valid) errors.amount = amtCheck.error!;

  switch (input.type) {
    case 'send_money':
      if (!input.recipientName?.trim()) errors.recipientName = 'Recipient name is required.';
      if (!input.recipientPhone?.trim()) errors.recipientPhone = 'Recipient phone is required.';
      else if (!/^\+?[\d\s\-]{7,15}$/.test(input.recipientPhone.trim()))
        errors.recipientPhone = 'Enter a valid phone number.';
      break;

    case 'pochi':
      if (!input.businessName?.trim()) errors.businessName = 'Business name is required.';
      break;

    case 'paybill':
      if (!input.businessName?.trim()) errors.businessName = 'Business name is required.';
      if (!input.paybillNumber?.trim()) errors.paybillNumber = 'Paybill number is required.';
      else if (!/^\d{4,10}$/.test(input.paybillNumber.trim()))
        errors.paybillNumber = 'Paybill number must be 4–10 digits.';
      if (!input.accountNumber?.trim()) errors.accountNumber = 'Account number is required.';
      break;

    case 'buy_goods':
      if (!input.merchantName?.trim()) errors.merchantName = 'Merchant name is required.';
      if (!input.tillNumber?.trim()) errors.tillNumber = 'Till number is required.';
      else if (!/^\d{4,10}$/.test(input.tillNumber.trim()))
        errors.tillNumber = 'Till number must be 4–10 digits.';
      break;

    case 'receive_money':
      if (!input.senderName?.trim()) errors.senderName = 'Sender name is required.';
      if (!input.senderPhone?.trim()) errors.senderPhone = 'Sender phone is required.';
      else if (!/^\+?[\d\s\-]{7,15}$/.test(input.senderPhone.trim()))
        errors.senderPhone = 'Enter a valid phone number.';
      break;

    case 'update_balance':
      if (!input.senderName?.trim()) errors.senderName = 'Sender name is required.';
      if (!input.senderPhone?.trim()) errors.senderPhone = 'Sender phone is required.';
      else if (!/^\+?[\d\s\-]{7,15}$/.test(input.senderPhone.trim()))
        errors.senderPhone = 'Enter a valid phone number.';
      break;
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

// ─── Balance Validation ───────────────────────────────────────────────────────

export function validateSufficientBalance(
  balanceCents: number,
  amountCents: number,
  feeCents: number
): AmountValidationResult {
  const total = amountCents + feeCents;
  if (total > balanceCents) {
    return {
      valid: false,
      error: `Insufficient balance. You need KES ${(total / 100).toFixed(2)} but have KES ${(balanceCents / 100).toFixed(2)}.`,
    };
  }
  return { valid: true };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function isOutgoing(type: TransactionInput['type']): boolean {
  return type === 'send_money' || type === 'pochi' || type === 'paybill' || type === 'buy_goods';
}
