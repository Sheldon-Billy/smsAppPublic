'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import {
  useAppStore,
  selectConversationMessages,
} from '../../store';
import { Avatar } from '../../components/ui/Avatar';
import { MessageCard } from '../../components/conversation/MessageCard';
import { DateSeparator } from '../../components/conversation/DateSeparator';
import { Modal } from '../../components/ui/Modal';
import { TransactionTypeSelector } from '../../components/wallet/TransactionTypeSelector';
import { TransactionForm } from '../../components/wallet/TransactionForm';
import { ToastContainer } from '../../components/ui/Toast';
import { TransactionHistoryPane } from '../wallet/TransactionHistoryPane';
import type { TransactionType, TransactionInput } from '@sms-app/core';
import { isSameDay } from '@sms-app/core';
import { cn } from '../../components/ui/cn';

interface ToastItem { id: string; message: string; type: 'success' | 'error'; }

export function ConversationPane() {
  const activeId = useAppStore((s) => s.activeConversationId);
  const conversations = useAppStore((s) => s.conversations);
  const balanceCents = useAppStore((s) => s.balanceCents);
  const settings = useAppStore((s) => s.settings);
  const setActiveConversation = useAppStore((s) => s.setActiveConversation);
  const deleteMessage = useAppStore((s) => s.deleteMessage);
  const submitTransaction = useAppStore((s) => s.submitTransaction);

  const messages = useAppStore(
    activeId ? selectConversationMessages(activeId) : () => []
  );

  const conversation = conversations.find((c) => c.id === activeId) ?? null;
  const isWallet = conversation?.isWallet ?? false;

  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [selectedType, setSelectedType] = useState<TransactionType | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const addToast = useCallback((message: string, type: 'success' | 'error') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const handleTransactionSubmit = useCallback(
    (input: TransactionInput) => {
      if (!activeId) return;
      setSubmitting(true);
      try {
        const result = submitTransaction(input, activeId);
        if (result.success) {
          setSelectedType(null);
          setShowTypeSelector(false);
          addToast('Message sent', 'success');
          setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 150);
        } else {
          const failed = result as { success: false; error: string };
          addToast(failed.error, 'error');
        }
      } finally {
        setSubmitting(false);
      }
    },
    [activeId, submitTransaction, addToast]
  );

  // ── Empty state (no conversation selected) ───────────────────────────────
  if (!conversation) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-[#f5f5f5] dark:bg-[#121212] gap-3">
        <div className="w-20 h-20 rounded-full bg-white dark:bg-[#1e1e1e] flex items-center justify-center shadow-sm">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gray-300 dark:text-gray-600">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </div>
        <p className="text-sm text-gray-400 dark:text-gray-500">Select a conversation</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#f5f5f5] dark:bg-[#121212]">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-2 py-2 bg-white dark:bg-[#1e1e1e] border-b border-gray-100 dark:border-[#2a2a2a]">
        <button
          onClick={() => setActiveConversation(null)}
          className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#2a2a2a] transition-colors md:hidden"
          aria-label="Back"
        >
          <ArrowLeft size={22} />
        </button>

        <Avatar
          initials={conversation.avatarInitials}
          color={conversation.avatarColor}
          size="sm"
        />

        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-semibold text-gray-900 dark:text-gray-100 truncate leading-tight">
            {conversation.senderName}
          </p>
          {conversation.senderPhone && (
            <p className="text-xs text-gray-400 dark:text-gray-500 truncate leading-tight">
              {conversation.senderPhone}
            </p>
          )}
        </div>

      </div>

      {/* ── Messages ─────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto scrollbar-hide px-2 py-3">
        {messages.map((msg, idx) => {
          const prev = messages[idx - 1];
          const showSeparator = !prev || !isSameDay(prev.timestamp, msg.timestamp);
          return (
            <React.Fragment key={msg.id}>
              {showSeparator && <DateSeparator isoDate={msg.timestamp} />}
              <MessageCard
                message={msg}
                isWallet={isWallet}
                onDelete={(id) => deleteMessage(id)}
              />
            </React.Fragment>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* ── M-PESA FAB ───────────────────────────────────────────────────── */}
      {isWallet && (
        <div className="bg-[#f5f5f5] dark:bg-[#121212] px-4 pb-4 pt-2 flex justify-end">
          <button
            onClick={() => setShowTypeSelector(true)}
            className={cn(
              'w-14 h-14 rounded-full flex items-center justify-center',
              'bg-[#16a34a] hover:bg-[#15803d] active:bg-[#166534]',
              'shadow-lg shadow-green-700/30',
              'transition-all duration-150 active:scale-95'
            )}
            aria-label="New M-PESA transaction"
            title="New M-PESA transaction"
          >
            <Plus size={28} color="white" />
          </button>
        </div>
      )}

      {/* ── Transaction type selector modal ─────────────────────────────── */}
      <Modal
        isOpen={showTypeSelector && !selectedType}
        onClose={() => setShowTypeSelector(false)}
        title="M-PESA"
        size="md"
      >
        <TransactionTypeSelector onSelect={(t) => setSelectedType(t)} />
      </Modal>

      {/* ── Transaction form modal ───────────────────────────────────────── */}
      <Modal
        isOpen={!!selectedType}
        onClose={() => setSelectedType(null)}
        size="md"
      >
        {selectedType && (
          <TransactionForm
            type={selectedType}
            currentBalance={balanceCents}
            fees={settings.fees}
            onSubmit={handleTransactionSubmit}
            onCancel={() => setSelectedType(null)}
            isLoading={submitting}
          />
        )}
      </Modal>

      {/* ── Transaction history modal ────────────────────────────────────── */}
      {/* Accessible from settings / future entry point — hidden for now */}

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
