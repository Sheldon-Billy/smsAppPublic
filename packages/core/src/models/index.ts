// ─── Transaction Types ────────────────────────────────────────────────────────

export type TransactionType =
  | 'send_money'
  | 'pochi'
  | 'paybill'
  | 'buy_goods'
  | 'receive_money'
  | 'update_balance';

export const TRANSACTION_LABELS: Record<TransactionType, string> = {
  send_money: 'Send Money',
  pochi: 'Pochi la Biashara',
  paybill: 'Paybill',
  buy_goods: 'Buy Goods / Till',
  receive_money: 'Receive Money',
  update_balance: 'Update Balance',
};

// ─── Message ─────────────────────────────────────────────────────────────────

export interface Message {
  id: string;
  conversationId: string;
  body: string;
  timestamp: string; // ISO 8601
  isIncoming: boolean; // true = received from sender, false = sent by user
  isRead: boolean;
  transactionId?: string; // linked wallet transaction
}

// ─── Conversation ─────────────────────────────────────────────────────────────

export interface Conversation {
  id: string;
  senderId: string;
  senderName: string;
  senderPhone?: string;
  avatarColor: string;
  avatarInitials: string;
  isPinned: boolean;
  isWallet: boolean;
  lastMessagePreview: string;
  lastMessageTimestamp: string; // ISO 8601
  unreadCount: number;
}

// ─── Transaction ──────────────────────────────────────────────────────────────

export interface Transaction {
  id: string;
  reference: string; // synthetic wallet reference
  type: TransactionType;
  amountCents: number;   // integer cents
  feeCents: number;      // integer cents
  balanceBefore: number; // integer cents
  balanceAfter: number;  // integer cents
  timestamp: string;     // ISO 8601
  messageId: string;     // linked message id
  conversationId: string;

  // Parties (populated based on type)
  recipientName?: string;
  recipientPhone?: string;
  senderName?: string;
  senderPhone?: string;
  businessName?: string;
  paybillNumber?: string;
  accountNumber?: string;
  merchantName?: string;
  tillNumber?: string;
  note?: string;
}

// ─── Wallet State ────────────────────────────────────────────────────────────��

export interface WalletState {
  balanceCents: number; // integer cents, e.g. KES 2000.00 = 200000
}

// ─── Fee Entry ────────────────────────────────────────────────────────────────

export interface FeeEntry {
  minCents: number;
  maxCents: number;
  transferFeeCents: number; // Send / Pochi / Till / Other mobile
  withdrawalFeeCents: number; // From agent
}

// ─── Settings ────────────────────────────────────────────────────────────────

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  dailyLimitCents: number;
  initialBalanceCents: number;
  fees: FeeEntry[];
}

// ─── Form Inputs (per transaction type) ──────────────────────────────────────

export interface SendMoneyInput {
  type: 'send_money';
  amountCents: number;
  recipientName: string;
  recipientPhone: string;
}

export interface PochiInput {
  type: 'pochi';
  amountCents: number;
  businessName: string;
}

export interface PaybillInput {
  type: 'paybill';
  amountCents: number;
  businessName: string;
  paybillNumber: string;
  accountNumber: string;
}

export interface BuyGoodsInput {
  type: 'buy_goods';
  amountCents: number;
  merchantName: string;
  tillNumber: string;
}

export interface ReceiveMoneyInput {
  type: 'receive_money';
  amountCents: number;
  senderName: string;
  senderPhone: string;
}

export interface UpdateBalanceInput {
  type: 'update_balance';
  amountCents: number;
  senderName: string;
  senderPhone: string;
  note?: string;
}

export type TransactionInput =
  | SendMoneyInput
  | PochiInput
  | PaybillInput
  | BuyGoodsInput
  | ReceiveMoneyInput
  | UpdateBalanceInput;

// ─── Transaction Result ───────────────────────────────────────────────────────

export type TransactionResult =
  | { success: true; transaction: Transaction; message: Message; newBalanceCents: number }
  | { success: false; error: string };
