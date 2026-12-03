import type {
  TransactionInput,
  Transaction,
  Message,
  TransactionResult,
  FeeEntry,
} from '../models';
import { validateTransactionInput, validateSufficientBalance, isOutgoing } from '../validation';
import { calculateFee } from '../wallet/fees';
import { generateId, generateTransactionReference, nowISO } from '../utils';
import { generateTransactionMessage, WALLET_SENDER_ID } from '../messages/generators';

// ─── Transaction Processor ────────────────────────────────────────────────────

export interface ProcessTransactionParams {
  input: TransactionInput;
  currentBalanceCents: number;
  conversationId: string;
  fees: FeeEntry[];
}

/**
 * Core transaction processor — framework-agnostic.
 * Validates, calculates fee + balance, creates transaction record and message.
 * Returns a TransactionResult which the caller must apply atomically to the store.
 */
export function processTransaction(params: ProcessTransactionParams): TransactionResult {
  const { input, currentBalanceCents, conversationId, fees } = params;

  // 1. Validate fields
  const fieldValidation = validateTransactionInput(input);
  if (!fieldValidation.valid) {
    const firstError = Object.values(fieldValidation.errors)[0];
    return { success: false, error: firstError };
  }

  // 2. Fee calculation
  const outgoing = isOutgoing(input.type);
  const feeCents = outgoing ? calculateFee(input.amountCents, fees) : 0;

  // 3. Balance check for outgoing
  if (outgoing) {
    const balCheck = validateSufficientBalance(currentBalanceCents, input.amountCents, feeCents);
    if (!balCheck.valid) return { success: false, error: balCheck.error! };
  }

  // 4. Calculate new balance
  const newBalanceCents = outgoing
    ? currentBalanceCents - input.amountCents - feeCents
    : currentBalanceCents + input.amountCents;

  // 5. Create IDs and reference
  const txId = generateId('tx');
  const msgId = generateId('msg');
  const reference = generateTransactionReference();
  const timestamp = nowISO();

  // 6. Build transaction record
  const transaction: Transaction = {
    id: txId,
    reference,
    type: input.type,
    amountCents: input.amountCents,
    feeCents,
    balanceBefore: currentBalanceCents,
    balanceAfter: newBalanceCents,
    timestamp,
    messageId: msgId,
    conversationId,
    // Parties
    recipientName: 'recipientName' in input ? input.recipientName : undefined,
    recipientPhone: 'recipientPhone' in input ? input.recipientPhone : undefined,
    senderName: 'senderName' in input ? input.senderName : undefined,
    senderPhone: 'senderPhone' in input ? input.senderPhone : undefined,
    businessName: 'businessName' in input ? input.businessName : undefined,
    paybillNumber: 'paybillNumber' in input ? input.paybillNumber : undefined,
    accountNumber: 'accountNumber' in input ? input.accountNumber : undefined,
    merchantName: 'merchantName' in input ? input.merchantName : undefined,
    tillNumber: 'tillNumber' in input ? input.tillNumber : undefined,
    note: 'note' in input ? input.note : undefined,
  };

  // 7. Generate message body
  const body = generateTransactionMessage(transaction);

  // 8. Build message record
  const message: Message = {
    id: msgId,
    conversationId,
    body,
    timestamp,
    isIncoming: !outgoing, // outgoing txns produce a "sent" confirmation; incoming produce a received msg
    isRead: false,
    transactionId: txId,
  };

  return {
    success: true,
    transaction,
    message,
    newBalanceCents,
  };
}
