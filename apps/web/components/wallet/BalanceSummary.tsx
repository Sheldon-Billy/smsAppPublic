'use client';

import React from 'react';
import { Wallet, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import type { Transaction } from '@sms-app/core';
import { formatKES, formatConversationTimestamp, TRANSACTION_LABELS } from '@sms-app/core';
import { cn } from '../ui/cn';

interface BalanceSummaryProps {
  balanceCents: number;
  recentTransactions: Transaction[];
  onViewHistory?: () => void;
}

export function BalanceSummary({ balanceCents, recentTransactions, onViewHistory }: BalanceSummaryProps) {
  return (
    <div className="bg-white dark:bg-dark-surface border-b border-gray-100 dark:border-dark-border">
      {/* Balance card */}
      <div className="mx-4 my-3 bg-gradient-to-br from-wallet-600 to-wallet-700 rounded-2xl p-4 text-white">
        <div className="flex items-center gap-2 mb-1">
          <Wallet size={15} className="opacity-80" />
          <span className="text-xs font-medium opacity-80">M-PESA Balance</span>
        </div>
        <p className="text-2xl font-bold tracking-tight">{formatKES(balanceCents)}</p>
      </div>

      {/* Recent activity */}
      {recentTransactions.length > 0 && (
        <div className="px-4 pb-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Recent</p>
            {onViewHistory && (
              <button onClick={onViewHistory} className="text-xs text-wallet-600 dark:text-wallet-400 font-medium hover:underline">
                See all
              </button>
            )}
          </div>
          <div className="space-y-2">
            {recentTransactions.slice(0, 3).map((tx) => {
              const isCredit = tx.type === 'receive_money' || tx.type === 'update_balance';
              return (
                <div key={tx.id} className="flex items-center gap-3">
                  <div className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                    isCredit ? 'bg-wallet-100 dark:bg-wallet-900/30 text-wallet-600 dark:text-wallet-400' : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                  )}>
                    {isCredit ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate">{TRANSACTION_LABELS[tx.type]}</p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500">{formatConversationTimestamp(tx.timestamp)}</p>
                  </div>
                  <span className={cn('text-xs font-semibold', isCredit ? 'text-wallet-600 dark:text-wallet-400' : 'text-red-600 dark:text-red-400')}>
                    {isCredit ? '+' : '-'}{formatKES(tx.amountCents)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
