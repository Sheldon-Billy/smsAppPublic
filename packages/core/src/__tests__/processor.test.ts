import { processTransaction } from '../transactions/processor';
import { DEFAULT_FEES, INITIAL_BALANCE_CENTS } from '../wallet/fees';

const CONV_ID = 'conv_mpesa';

describe('Initial balance', () => {
  it('should equal KES 2,000.00 (200000 cents)', () => {
    expect(INITIAL_BALANCE_CENTS).toBe(200000);
  });
});

describe('Send Money', () => {
  const BASE_INPUT = {
    type: 'send_money' as const,
    amountCents: 50000, // Ksh500
    recipientName: 'ALICE KAMAU',
    recipientPhone: '0712000001',
  };

  it('deducts amount and fee from balance', () => {
    const result = processTransaction({
      input: BASE_INPUT,
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    // Ksh500 is in the 101–500 band → fee = 700 cents (Ksh7)
    expect(result.transaction.feeCents).toBe(700);
    expect(result.newBalanceCents).toBe(200000 - 50000 - 700);
  });

  it('contains recipient information and phone in the message', () => {
    const result = processTransaction({
      input: BASE_INPUT,
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.message.body).toContain('ALICE KAMAU');
    // Phone appears in message (unmasked for send money)
    expect(result.message.body).toContain('0712000001');
  });

  it('message starts with UK reference code (10 chars)', () => {
    const result = processTransaction({
      input: BASE_INPUT,
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.transaction.reference).toMatch(/^UK[A-Z0-9]{8}$/);
  });

  it('message contains Confirmed', () => {
    const result = processTransaction({
      input: BASE_INPUT,
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.message.body).toContain('Confirmed');
  });

  it('message contains Ksh currency format', () => {
    const result = processTransaction({
      input: BASE_INPUT,
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.message.body).toContain('Ksh');
  });

  it('rejects insufficient balance', () => {
    const result = processTransaction({
      input: { ...BASE_INPUT, amountCents: 300000 },
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error).toMatch(/insufficient/i);
  });

  it('rejects zero amount', () => {
    const result = processTransaction({
      input: { ...BASE_INPUT, amountCents: 0 },
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(false);
  });

  it('rejects negative amount', () => {
    const result = processTransaction({
      input: { ...BASE_INPUT, amountCents: -1000 },
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(false);
  });
});

describe('Pochi la Biashara', () => {
  it('does NOT include a recipient phone number in the message', () => {
    const result = processTransaction({
      input: {
        type: 'pochi',
        amountCents: 6000,
        businessName: 'MAMA MBOGA STORE',
      },
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.message.body).toContain('MAMA MBOGA STORE');
    // No phone pattern
    expect(result.message.body).not.toMatch(/\d{10}/);
    expect(result.message.body).not.toMatch(/\+254/);
  });

  it('contains "sent to" in message', () => {
    const result = processTransaction({
      input: { type: 'pochi', amountCents: 6000, businessName: 'MAMA MBOGA STORE' },
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.message.body).toContain('sent to');
  });
});

describe('Paybill', () => {
  it('contains paybill business name and account number', () => {
    const result = processTransaction({
      input: {
        type: 'paybill',
        amountCents: 100000,
        businessName: 'KENYA POWER',
        paybillNumber: '888880',
        accountNumber: 'ACC123456',
      },
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.message.body).toContain('KENYA POWER');
    expect(result.message.body).toContain('ACC123456');
  });
});

describe('Buy Goods / Till', () => {
  it('contains "paid to" and merchant name', () => {
    const result = processTransaction({
      input: {
        type: 'buy_goods',
        amountCents: 68500,
        merchantName: 'NAIVAS SUPERMARKET',
        tillNumber: '123456',
      },
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.message.body).toContain('NAIVAS SUPERMARKET');
    expect(result.message.body).toContain('paid to');
  });
});

describe('Receive Money', () => {
  it('increases the balance and has zero fee', () => {
    const result = processTransaction({
      input: {
        type: 'receive_money',
        amountCents: 60000,
        senderName: 'COMFORTINE OLUNGA',
        senderPhone: '0796123545',
      },
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.newBalanceCents).toBe(260000);
    expect(result.transaction.feeCents).toBe(0);
  });

  it('contains "You have received" and masked phone in message', () => {
    const result = processTransaction({
      input: {
        type: 'receive_money',
        amountCents: 60000,
        senderName: 'COMFORTINE OLUNGA',
        senderPhone: '0796123545',
      },
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.message.body).toContain('You have received');
    expect(result.message.body).toContain('COMFORTINE OLUNGA');
    // Phone should be masked like 0796***545
    expect(result.message.body).toContain('***');
  });
});

describe('Update Balance', () => {
  it('increases the balance', () => {
    const result = processTransaction({
      input: {
        type: 'update_balance',
        amountCents: 250000,
        senderName: 'SAMUEL MWAMBA',
        senderPhone: '0703123376',
      },
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.newBalanceCents).toBe(450000);
  });

  it('message contains "You have received" and masked phone', () => {
    const result = processTransaction({
      input: {
        type: 'update_balance',
        amountCents: 250000,
        senderName: 'SAMUEL MWAMBA',
        senderPhone: '0703123376',
      },
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.message.body).toContain('SAMUEL MWAMBA');
    expect(result.message.body).toContain('***');
  });
});

describe('Transaction references', () => {
  it('all references match UK + 8 alphanumeric pattern', () => {
    const inputs = Array.from({ length: 10 }, (_, i) => ({
      input: {
        type: 'receive_money' as const,
        amountCents: 1000,
        senderName: `SENDER ${i}`,
        senderPhone: '0712000001',
      },
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    }));

    const refs = inputs
      .map(p => processTransaction(p))
      .filter(r => r.success)
      .map(r => (r as { success: true; transaction: { reference: string } }).transaction.reference);

    // All match the M-PESA pattern
    refs.forEach(ref => expect(ref).toMatch(/^UK[A-Z0-9]{8}$/));
    // All unique
    expect(new Set(refs).size).toBe(refs.length);
  });
});

describe('Balance matches transaction record', () => {
  it('balanceAfter equals newBalanceCents', () => {
    const result = processTransaction({
      input: {
        type: 'send_money',
        amountCents: 10000,
        recipientName: 'TEST USER',
        recipientPhone: '0711000000',
      },
      currentBalanceCents: 200000,
      conversationId: CONV_ID,
      fees: DEFAULT_FEES,
    });
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.transaction.balanceAfter).toBe(result.newBalanceCents);
  });
});
