import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  Conversation,
  Message,
  Transaction,
  AppSettings,
  FeeEntry,
  TransactionInput,
  TransactionResult,
} from '@sms-app/core';
import {
  SEED_CONVERSATIONS,
  SEED_MESSAGES,
  DEFAULT_FEES,
  INITIAL_BALANCE_CENTS,
  processTransaction,
} from '@sms-app/core';

// ─── State Shape ──────────────────────────────────────────────────────────────

interface AppState {
  conversations: Conversation[];
  messages: Message[];
  transactions: Transaction[];
  balanceCents: number;
  settings: AppSettings;
  activeConversationId: string | null;
  searchQuery: string;
  isHydrated: boolean;

  seedIfEmpty: () => void;
  setHydrated: () => void;
  setActiveConversation: (id: string | null) => void;
  markConversationRead: (id: string) => void;
  addMessage: (message: Message) => void;
  deleteMessage: (id: string) => void;
  setSearchQuery: (q: string) => void;
  submitTransaction: (input: TransactionInput, conversationId: string) => TransactionResult;
  updateSettings: (partial: Partial<AppSettings>) => void;
  updateFees: (fees: FeeEntry[]) => void;
  resetApp: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  dailyLimitCents: 15000000,
  initialBalanceCents: INITIAL_BALANCE_CENTS,
  fees: DEFAULT_FEES,
};

const sampleNow = Date.now();
const MOBILE_EXTRA_CONVERSATIONS: Conversation[] = [
  { id: 'conv_auntie_grace', senderId: 'sender_auntie_grace', senderName: 'Auntie Grace', senderPhone: '0720 555 014', avatarColor: '#9333ea', avatarInitials: 'AG', isPinned: false, isWallet: false, lastMessagePreview: 'Asante sana mwanangu, Mungu akubariki.', lastMessageTimestamp: new Date(sampleNow - 4 * 60_000).toISOString(), unreadCount: 1 },
  { id: 'conv_david', senderId: 'sender_david', senderName: 'David', senderPhone: '0718 222 903', avatarColor: '#0891b2', avatarInitials: 'D', isPinned: false, isWallet: false, lastMessagePreview: 'Nitumie location nikifika karibu.', lastMessageTimestamp: new Date(sampleNow - 12 * 60_000).toISOString(), unreadCount: 0 },
  { id: 'conv_kplc', senderId: 'sender_kplc', senderName: 'Kenya Power', senderPhone: undefined, avatarColor: '#ca8a04', avatarInitials: 'KP', isPinned: false, isWallet: false, lastMessagePreview: 'Planned maintenance in your area tomorrow, 9 AM–1 PM.', lastMessageTimestamp: new Date(sampleNow - 35 * 60_000).toISOString(), unreadCount: 0 },
];
const MOBILE_EXTRA_MESSAGES: Message[] = [
  { id: 'msg_brian_extra_1', conversationId: 'conv_brian', body: 'Niko kwa stage sasa, nitakupigia nikifika.', timestamp: new Date(sampleNow - 18 * 60_000).toISOString(), isIncoming: true, isRead: true },
  { id: 'msg_mom_extra_1', conversationId: 'conv_mom', body: 'Nikipitia soko nikuletee matunda?', timestamp: new Date(sampleNow - 9 * 60_000).toISOString(), isIncoming: true, isRead: true },
  { id: 'msg_auntie_grace_1', conversationId: 'conv_auntie_grace', body: 'Habari mwanangu, nilipokea pesa ulizotuma. Asante sana!', timestamp: new Date(sampleNow - 6 * 60_000).toISOString(), isIncoming: true, isRead: false },
  { id: 'msg_auntie_grace_2', conversationId: 'conv_auntie_grace', body: 'Asante sana mwanangu, Mungu akubariki.', timestamp: new Date(sampleNow - 4 * 60_000).toISOString(), isIncoming: true, isRead: false },
  { id: 'msg_david_1', conversationId: 'conv_david', body: 'Tuko bado on for lunch leo?', timestamp: new Date(sampleNow - 16 * 60_000).toISOString(), isIncoming: true, isRead: true },
  { id: 'msg_david_2', conversationId: 'conv_david', body: 'Ndio, saa moja hivi iko sawa.', timestamp: new Date(sampleNow - 14 * 60_000).toISOString(), isIncoming: false, isRead: true },
  { id: 'msg_david_3', conversationId: 'conv_david', body: 'Nitumie location nikifika karibu.', timestamp: new Date(sampleNow - 12 * 60_000).toISOString(), isIncoming: true, isRead: true },
  { id: 'msg_kplc_1', conversationId: 'conv_kplc', body: 'Kenya Power notice: Planned maintenance in your area tomorrow, 9 AM–1 PM. For assistance call 97771.', timestamp: new Date(sampleNow - 35 * 60_000).toISOString(), isIncoming: true, isRead: true },
];

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      conversations: [],
      messages: [],
      transactions: [],
      balanceCents: INITIAL_BALANCE_CENTS,
      settings: DEFAULT_SETTINGS,
      activeConversationId: null,
      searchQuery: '',
      isHydrated: false,

      setHydrated: () => set({ isHydrated: true }),

      seedIfEmpty: () => {
        set((state) => {
          const seededConversations = state.conversations.length === 0
            ? [...SEED_CONVERSATIONS, ...MOBILE_EXTRA_CONVERSATIONS]
            : [...state.conversations, ...MOBILE_EXTRA_CONVERSATIONS.filter(extra => !state.conversations.some(c => c.id === extra.id))];
          const seededMessages = state.messages.length === 0
            ? [...SEED_MESSAGES, ...MOBILE_EXTRA_MESSAGES]
            : [...state.messages, ...MOBILE_EXTRA_MESSAGES.filter(extra => !state.messages.some(m => m.id === extra.id))];
          const latestByConversation = new Map<string, Message>();
          for (const message of seededMessages) {
            const previous = latestByConversation.get(message.conversationId);
            if (!previous || message.timestamp > previous.timestamp) latestByConversation.set(message.conversationId, message);
          }
          return {
            conversations: seededConversations.map(conversation => {
              const latest = latestByConversation.get(conversation.id);
              return latest && latest.timestamp > conversation.lastMessageTimestamp
                ? { ...conversation, lastMessagePreview: latest.body.split('\n')[0].slice(0, 80), lastMessageTimestamp: latest.timestamp }
                : conversation;
            }),
            messages: seededMessages,
            balanceCents: state.conversations.length === 0 ? INITIAL_BALANCE_CENTS : state.balanceCents,
          };
        });
      },

      setActiveConversation: (id) => {
        set({ activeConversationId: id });
        if (id) get().markConversationRead(id);
      },

      markConversationRead: (id) => {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === id ? { ...c, unreadCount: 0 } : c
          ),
          messages: state.messages.map((m) =>
            m.conversationId === id ? { ...m, isRead: true } : m
          ),
        }));
      },

      addMessage: (message) => {
        set((state) => ({
          messages: [...state.messages, message],
          conversations: state.conversations.map((c) => {
            if (c.id === message.conversationId) {
              const isActive = state.activeConversationId === c.id;
              return {
                ...c,
                lastMessagePreview: message.body.split('\n')[0].slice(0, 80),
                lastMessageTimestamp: message.timestamp,
                unreadCount: isActive ? 0 : c.unreadCount + (message.isIncoming ? 1 : 0),
              };
            }
            return c;
          }),
        }));
      },

      deleteMessage: (id) =>
        set((state) => ({ messages: state.messages.filter((m) => m.id !== id) })),

      setSearchQuery: (q) => set({ searchQuery: q }),

      submitTransaction: (input, conversationId) => {
        const { balanceCents, settings } = get();
        const result = processTransaction({
          input,
          currentBalanceCents: balanceCents,
          conversationId,
          fees: settings.fees,
        });

        if (result.success) {
          set((state) => ({
            balanceCents: result.newBalanceCents,
            transactions: [...state.transactions, result.transaction],
            messages: [...state.messages, result.message],
            conversations: state.conversations.map((c) => {
              if (c.id === conversationId) {
                const isActive = state.activeConversationId === c.id;
                return {
                  ...c,
                  lastMessagePreview: result.message.body.split('\n')[0].slice(0, 80),
                  lastMessageTimestamp: result.message.timestamp,
                  unreadCount: isActive ? 0 : c.unreadCount + 1,
                };
              }
              return c;
            }),
          }));
        }

        return result;
      },

      updateSettings: (partial) =>
        set((state) => ({ settings: { ...state.settings, ...partial } })),

      updateFees: (fees) =>
        set((state) => ({ settings: { ...state.settings, fees } })),

      resetApp: () =>
        set({
          conversations: SEED_CONVERSATIONS,
          messages: SEED_MESSAGES,
          transactions: [],
          balanceCents: INITIAL_BALANCE_CENTS,
          settings: DEFAULT_SETTINGS,
          activeConversationId: null,
          searchQuery: '',
        }),
    }),
    {
      name: 'sms-app-mobile-v2',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        conversations: state.conversations,
        messages: state.messages,
        transactions: state.transactions,
        balanceCents: state.balanceCents,
        settings: state.settings,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.settings.theme === 'system') {
          state.updateSettings({ theme: 'dark' });
        }
        state?.setHydrated();
      },
    }
  )
);

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectSortedConversations = (state: AppState) =>
  [...state.conversations].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return new Date(b.lastMessageTimestamp).getTime() - new Date(a.lastMessageTimestamp).getTime();
  });

export const selectConversationMessages = (conversationId: string) => (state: AppState) =>
  state.messages
    .filter((m) => m.conversationId === conversationId)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

export const selectFilteredConversations = (state: AppState) => {
  const q = state.searchQuery.toLowerCase().trim();
  if (!q) return selectSortedConversations(state);
  return selectSortedConversations(state).filter(
    (c) =>
      c.senderName.toLowerCase().includes(q) ||
      c.lastMessagePreview.toLowerCase().includes(q) ||
      (c.senderPhone ?? '').toLowerCase().includes(q) ||
      state.messages.some(
        (m) => m.conversationId === c.id && m.body.toLowerCase().includes(q)
      )
  );
};

export const selectWalletConversation = (state: AppState) =>
  state.conversations.find((c) => c.isWallet) ?? null;
