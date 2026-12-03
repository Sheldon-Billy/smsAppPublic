'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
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
  // Data
  conversations: Conversation[];
  messages: Message[];
  transactions: Transaction[];
  balanceCents: number;

  // Settings
  settings: AppSettings;

  // UI
  activeConversationId: string | null;
  searchQuery: string;
  isHydrated: boolean;

  // ─── Actions ───────────────────────────────────────────────────────────────

  // Seed
  seedIfEmpty: () => void;
  setHydrated: () => void;

  // Conversations
  setActiveConversation: (id: string | null) => void;
  markConversationRead: (id: string) => void;

  // Messages
  addMessage: (message: Message) => void;
  deleteMessage: (id: string) => void;
  markMessageRead: (id: string) => void;

  // Search
  setSearchQuery: (q: string) => void;

  // Transactions
  submitTransaction: (input: TransactionInput, conversationId: string) => TransactionResult;

  // Settings
  updateSettings: (partial: Partial<AppSettings>) => void;
  updateFees: (fees: FeeEntry[]) => void;

  // Reset
  resetApp: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  dailyLimitCents: 15000000, // KES 150,000
  initialBalanceCents: INITIAL_BALANCE_CENTS,
  fees: DEFAULT_FEES,
};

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
        const { conversations } = get();
        if (conversations.length === 0) {
          set({
            conversations: SEED_CONVERSATIONS,
            messages: SEED_MESSAGES,
            balanceCents: INITIAL_BALANCE_CENTS,
          });
        }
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
        set((state) => {
          const updatedConversations = state.conversations.map((c) => {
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
          });
          return {
            messages: [...state.messages, message],
            conversations: updatedConversations,
          };
        });
      },

      deleteMessage: (id) => {
        set((state) => ({
          messages: state.messages.filter((m) => m.id !== id),
        }));
      },

      markMessageRead: (id) => {
        set((state) => ({
          messages: state.messages.map((m) => (m.id === id ? { ...m, isRead: true } : m)),
        }));
      },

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
          // Atomic update
          set((state) => {
            const updatedConversations = state.conversations.map((c) => {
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
            });

            return {
              balanceCents: result.newBalanceCents,
              transactions: [...state.transactions, result.transaction],
              messages: [...state.messages, result.message],
              conversations: updatedConversations,
            };
          });
        }

        return result;
      },

      updateSettings: (partial) => {
        set((state) => ({
          settings: { ...state.settings, ...partial },
        }));
      },

      updateFees: (fees) => {
        set((state) => ({
          settings: { ...state.settings, fees },
        }));
      },

      resetApp: () => {
        set({
          conversations: SEED_CONVERSATIONS,
          messages: SEED_MESSAGES,
          transactions: [],
          balanceCents: INITIAL_BALANCE_CENTS,
          settings: DEFAULT_SETTINGS,
          activeConversationId: null,
          searchQuery: '',
        });
      },
    }),
    {
      name: 'sms-app-v2',
      storage: createJSONStorage(() => {
        // Guard against SSR
        if (typeof window === 'undefined') {
          return {
            getItem: () => null,
            setItem: () => {},
            removeItem: () => {},
          };
        }
        return localStorage;
      }),
      partialize: (state) => ({
        conversations: state.conversations,
        messages: state.messages,
        transactions: state.transactions,
        balanceCents: state.balanceCents,
        settings: state.settings,
      }),
      onRehydrateStorage: () => (state) => {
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

export const selectTotalUnread = (state: AppState) =>
  state.conversations.reduce((acc, c) => acc + c.unreadCount, 0);
