import type { Conversation, Message } from '../models';
import { WALLET_SENDER_ID, WALLET_NAME } from './generators';

// ─── Time helpers ─────────────────────────────────────────────────────────────

function daysAgo(n: number, hours = 10, minutes = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

function minsAgo(n: number): string {
  return new Date(Date.now() - n * 60 * 1000).toISOString();
}

// ─── Seed Conversations ───────────────────────────────────────────────────────

export const SEED_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv_mpesa',
    senderId: WALLET_SENDER_ID,
    senderName: WALLET_NAME,
    senderPhone: undefined,
    avatarColor: '#16a34a',
    avatarInitials: 'MP',
    isPinned: true,
    isWallet: true,
    lastMessagePreview: 'UKN6F32PW7 Confirmed.You have received Ksh2,500.00 from SAMUEL  MWAMBA 0703***376',
    lastMessageTimestamp: daysAgo(5, 15, 48),
    unreadCount: 1,
  },
  {
    id: 'conv_brian',
    senderId: 'sender_brian',
    senderName: 'Brian',
    senderPhone: '0712 345 678',
    avatarColor: '#2563eb',
    avatarInitials: 'B',
    isPinned: false,
    isWallet: false,
    lastMessagePreview: 'Sawa basi, tutaonana kesho asubuhi',
    lastMessageTimestamp: minsAgo(22),
    unreadCount: 2,
  },
  {
    id: 'conv_mom',
    senderId: 'sender_mom',
    senderName: 'Mom',
    senderPhone: '0722 111 222',
    avatarColor: '#dc2626',
    avatarInitials: 'M',
    isPinned: false,
    isWallet: false,
    lastMessagePreview: 'Umefika nyumbani salama?',
    lastMessageTimestamp: daysAgo(0, 14, 30),
    unreadCount: 0,
  },
  {
    id: 'conv_work',
    senderId: 'sender_work',
    senderName: 'Work Group',
    senderPhone: undefined,
    avatarColor: '#7c3aed',
    avatarInitials: 'WG',
    isPinned: false,
    isWallet: false,
    lastMessagePreview: 'Team meeting moved to Thursday at 10 AM',
    lastMessageTimestamp: daysAgo(1, 8, 20),
    unreadCount: 3,
  },
  {
    id: 'conv_naomi',
    senderId: 'sender_naomi',
    senderName: 'Naomi',
    senderPhone: '0733 987 654',
    avatarColor: '#be185d',
    avatarInitials: 'N',
    isPinned: false,
    isWallet: false,
    lastMessagePreview: 'Haha okay! See you at 5 then 😄',
    lastMessageTimestamp: daysAgo(1, 19, 25),
    unreadCount: 0,
  },
  {
    id: 'conv_safaricom',
    senderId: 'sender_safaricom',
    senderName: 'Safaricom',
    senderPhone: undefined,
    avatarColor: '#16a34a',
    avatarInitials: 'SC',
    isPinned: false,
    isWallet: false,
    lastMessagePreview: 'You have used 80% of your data bundle. Dial *544# to buy more.',
    lastMessageTimestamp: daysAgo(0, 7, 5),
    unreadCount: 0,
  },
  {
    id: 'conv_equity',
    senderId: 'sender_equity',
    senderName: 'Equity Bank',
    senderPhone: undefined,
    avatarColor: '#d97706',
    avatarInitials: 'EB',
    isPinned: false,
    isWallet: false,
    lastMessagePreview: 'Your account has been credited Ksh5,000.00. Bal: Ksh23,450.00',
    lastMessageTimestamp: daysAgo(2, 16, 10),
    unreadCount: 0,
  },
  {
    id: 'conv_james',
    senderId: 'sender_james',
    senderName: 'James',
    senderPhone: '0798 456 123',
    avatarColor: '#b45309',
    avatarInitials: 'J',
    isPinned: false,
    isWallet: false,
    lastMessagePreview: 'Did you check the game last night? 🔥',
    lastMessageTimestamp: daysAgo(3, 22, 0),
    unreadCount: 0,
  },
  {
    id: 'conv_delivery',
    senderId: 'sender_delivery',
    senderName: 'Jumia',
    senderPhone: undefined,
    avatarColor: '#ea580c',
    avatarInitials: 'JM',
    isPinned: false,
    isWallet: false,
    lastMessagePreview: 'Your package will be delivered today between 2–5 PM.',
    lastMessageTimestamp: daysAgo(0, 11, 50),
    unreadCount: 1,
  },
  {
    id: 'conv_doctor',
    senderId: 'sender_doctor',
    senderName: 'Aga Khan Hospital',
    senderPhone: undefined,
    avatarColor: '#0f766e',
    avatarInitials: 'AK',
    isPinned: false,
    isWallet: false,
    lastMessagePreview: 'Reminder: Your appointment with Dr. Mwangi is tomorrow at 10:00 AM.',
    lastMessageTimestamp: daysAgo(1, 15, 5),
    unreadCount: 1,
  },
];

// ─── Seed Messages ────────────────────────────────────────────────────────────

export const SEED_MESSAGES: Message[] = [

  // ── MPESA — pre-seeded historical transactions ────────────────────────────
  {
    id: 'msg_mpesa_1',
    conversationId: 'conv_mpesa',
    body: 'UKN6F32PW7 Confirmed.You have received Ksh2,500.00 from SAMUEL  MWAMBA 0703***376 on ' + formatSeedDate(daysAgo(5, 15, 48)) + ' New M-PESA balance is Ksh2,500.00. Invest & earn daily interest with ZIIDI on https://saf.cx/cF6ir',
    timestamp: daysAgo(5, 15, 48),
    isIncoming: true,
    isRead: false,
  },
  {
    id: 'msg_mpesa_2',
    conversationId: 'conv_mpesa',
    body: 'UKPIT37Q8J Confirmed.You have received Ksh600.00 from Comfortine  Olunga 0796***545 on ' + formatSeedDate(daysAgo(4, 12, 59)) + ' New M-PESA balance is Ksh1,063.46. Invest & earn daily interest with ZIIDI on https://saf.cx/cF6ir',
    timestamp: daysAgo(4, 12, 59),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_mpesa_3',
    conversationId: 'conv_mpesa',
    body: 'UKOEK37MAV Confirmed. Ksh40.00 sent to JEREMIAH  MAINA on ' + formatSeedDate(daysAgo(4, 7, 59)) + '. New M-PESA balance is Ksh790.46. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,860.00. See all your balances now https://saf.cx/kWQpy',
    timestamp: daysAgo(4, 7, 59),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_mpesa_4',
    conversationId: 'conv_mpesa',
    body: 'UKNEK36UVJ Confirmed. Ksh685.00 paid to CLEANSHELF RONGAI FRESHMARKET. on ' + formatSeedDate(daysAgo(5, 21, 40)) + '. New M-PESA balance is Ksh1,000.46. Transaction cost, Ksh0.00. Amount you can transact within the day is 497,535.55. See all your balances now https://saf.cx/kWQpy',
    timestamp: daysAgo(5, 21, 40),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_mpesa_5',
    conversationId: 'conv_mpesa',
    body: 'UKPEK3EG89 Confirmed. Ksh200.00 sent to VINCENT  OKOTH 0114168625 on ' + formatSeedDate(daysAgo(3, 17, 32)) + '. New M-PESA balance is Ksh856.46. Transaction cost, Ksh7.00. Amount you can transact within the day is 499,580.00. See all your balances now https://saf.cx/iqIzU',
    timestamp: daysAgo(3, 17, 32),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_mpesa_6',
    conversationId: 'conv_mpesa',
    body: 'UKQEK3GYIC Confirmed. Ksh50.00 sent to JULIUS  NYAMWEYA on ' + formatSeedDate(daysAgo(2, 8, 22)) + '. New M-PESA balance is Ksh231.46. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,850.00. See all your balances now https://saf.cx/kWQpy',
    timestamp: daysAgo(2, 8, 22),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_mpesa_7',
    conversationId: 'conv_mpesa',
    body: 'UKQEK3H3II Confirmed. Ksh60.00 sent to MARK  MAKONJIO on ' + formatSeedDate(daysAgo(2, 9, 26)) + '. New M-PESA balance is Ksh101.46. Transaction cost, Ksh0.00. Amount you can transact within the day is 499,720.00. See all your balances now https://saf.cx/kWQpy',
    timestamp: daysAgo(2, 9, 26),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_mpesa_8',
    conversationId: 'conv_mpesa',
    body: 'UKQEK3HCG0 Confirmed. Ksh300.00 sent to HILDAH  JOSEPH 0113707785 on ' + formatSeedDate(daysAgo(1, 9, 59)) + '. New M-PESA balance is Ksh0.00. Transaction cost, Ksh7.00. Amount you can transact within the day is 499,420.00. See all your balances now https://saf.cx/iqIzU',
    timestamp: daysAgo(1, 9, 59),
    isIncoming: true,
    isRead: true,
  },

  // ── Brian ─────────────────────────────────────────────────────────────────
  {
    id: 'msg_brian_1',
    conversationId: 'conv_brian',
    body: 'Niaje mchanga, uko wapi saa hii?',
    timestamp: minsAgo(55),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_brian_2',
    conversationId: 'conv_brian',
    body: 'Niko town, naenda supermarket quick. Unahitaji kitu?',
    timestamp: minsAgo(48),
    isIncoming: false,
    isRead: true,
  },
  {
    id: 'msg_brian_3',
    conversationId: 'conv_brian',
    body: 'Nah niko sawa. Kesho tutakuwa wapi?',
    timestamp: minsAgo(35),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_brian_4',
    conversationId: 'conv_brian',
    body: 'Westgate at 2pm, labda baadaye tuende Junction',
    timestamp: minsAgo(25),
    isIncoming: false,
    isRead: true,
  },
  {
    id: 'msg_brian_5',
    conversationId: 'conv_brian',
    body: 'Sawa basi, tutaonana kesho asubuhi',
    timestamp: minsAgo(22),
    isIncoming: true,
    isRead: false,
  },

  // ── Mom ───────────────────────────────────────────────────────────────────
  {
    id: 'msg_mom_1',
    conversationId: 'conv_mom',
    body: 'Mtoto, ulikuwa unakula nini leo?',
    timestamp: daysAgo(0, 12, 0),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_mom_2',
    conversationId: 'conv_mom',
    body: 'Nilikula ugali na sukuma wiki mama 😊',
    timestamp: daysAgo(0, 12, 20),
    isIncoming: false,
    isRead: true,
  },
  {
    id: 'msg_mom_3',
    conversationId: 'conv_mom',
    body: 'Vizuri sana. Kumbuka kunywa maji mengi.',
    timestamp: daysAgo(0, 13, 10),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_mom_4',
    conversationId: 'conv_mom',
    body: 'Umefika nyumbani salama?',
    timestamp: daysAgo(0, 14, 30),
    isIncoming: true,
    isRead: true,
  },

  // ── Work Group ────────────────────────────────────────────────────────────
  {
    id: 'msg_work_1',
    conversationId: 'conv_work',
    body: 'Team, please remember to submit your weekly reports by 5 PM today.',
    timestamp: daysAgo(1, 8, 0),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_work_2',
    conversationId: 'conv_work',
    body: 'Done and submitted 👍',
    timestamp: daysAgo(1, 8, 12),
    isIncoming: false,
    isRead: true,
  },
  {
    id: 'msg_work_3',
    conversationId: 'conv_work',
    body: 'Team meeting moved to Thursday at 10 AM',
    timestamp: daysAgo(1, 8, 20),
    isIncoming: true,
    isRead: false,
  },

  // ── Naomi ─────────────────────────────────────────────────────────────────
  {
    id: 'msg_naomi_1',
    conversationId: 'conv_naomi',
    body: "Are you coming to Amira's birthday on Saturday?",
    timestamp: daysAgo(1, 17, 5),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_naomi_2',
    conversationId: 'conv_naomi',
    body: 'Yes! I already got her a gift. Around what time are people arriving?',
    timestamp: daysAgo(1, 17, 35),
    isIncoming: false,
    isRead: true,
  },
  {
    id: 'msg_naomi_3',
    conversationId: 'conv_naomi',
    body: "From 4pm but we're doing cake at 6",
    timestamp: daysAgo(1, 18, 50),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_naomi_4',
    conversationId: 'conv_naomi',
    body: "Perfect, I'll be there at 5 then",
    timestamp: daysAgo(1, 19, 15),
    isIncoming: false,
    isRead: true,
  },
  {
    id: 'msg_naomi_5',
    conversationId: 'conv_naomi',
    body: 'Haha okay! See you at 5 then 😄',
    timestamp: daysAgo(1, 19, 25),
    isIncoming: true,
    isRead: true,
  },

  // ── Safaricom ─────────────────────────────────────────────────────────────
  {
    id: 'msg_saf_1',
    conversationId: 'conv_safaricom',
    body: 'You have used 80% of your data bundle. Dial *544# to buy more data bundles.',
    timestamp: daysAgo(0, 7, 5),
    isIncoming: true,
    isRead: true,
  },

  // ── Equity Bank ───────────────────────────────────────────────────────────
  {
    id: 'msg_equity_1',
    conversationId: 'conv_equity',
    body: 'Dear Customer, your Equity Bank account ending in 4821 has been credited Ksh5,000.00. Bal: Ksh23,450.00. Date: 26/11/26. Ref: EQB20261125.',
    timestamp: daysAgo(2, 16, 10),
    isIncoming: true,
    isRead: true,
  },

  // ── James ─────────────────────────────────────────────────────────────────
  {
    id: 'msg_james_1',
    conversationId: 'conv_james',
    body: 'Bro that match was insane yesterday! Arsenal nearly blew it again 😂',
    timestamp: daysAgo(3, 21, 35),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_james_2',
    conversationId: 'conv_james',
    body: 'Lol they always do that 💀 at least they won though',
    timestamp: daysAgo(3, 21, 45),
    isIncoming: false,
    isRead: true,
  },
  {
    id: 'msg_james_3',
    conversationId: 'conv_james',
    body: 'Did you check the game last night? 🔥',
    timestamp: daysAgo(3, 22, 0),
    isIncoming: true,
    isRead: true,
  },

  // ── Jumia ─────────────────────────────────────────────────────────────────
  {
    id: 'msg_delivery_1',
    conversationId: 'conv_delivery',
    body: 'Your Jumia order #JM-2026-847291 has been dispatched and is on its way.',
    timestamp: daysAgo(0, 9, 30),
    isIncoming: true,
    isRead: true,
  },
  {
    id: 'msg_delivery_2',
    conversationId: 'conv_delivery',
    body: 'Your package will be delivered today between 2–5 PM. Please ensure someone is available to receive it.',
    timestamp: daysAgo(0, 11, 50),
    isIncoming: true,
    isRead: false,
  },

  // ── Aga Khan Hospital ─────────────────────────────────────────────────────
  {
    id: 'msg_doctor_1',
    conversationId: 'conv_doctor',
    body: 'Dear Patient, your appointment with Dr. Mwangi is scheduled for tomorrow at 10:00 AM. Please arrive 15 minutes early. Call 020-366-2000 if you need to reschedule.',
    timestamp: daysAgo(1, 15, 5),
    isIncoming: true,
    isRead: false,
  },
];

// ─── Helper used only within seed data ───────────────────────────────────────
// Formats a timestamp in M-PESA style for static seed strings.
function formatSeedDate(isoString: string): string {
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
