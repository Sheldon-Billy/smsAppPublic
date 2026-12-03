'use client';

import React from 'react';
import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import type { Transaction } from '@sms-app/core';
import { formatKES, formatConversationTimestamp, TRANSACTION_LABELS } from '@sms-app/core';
import { cn } from '../ui/cn';

interface MpesaBalanceStripProps {
  balanceCents: number;
  recentTransactions: Transaction[];
  onViewHistory?: () => void;
}

export function MpesaBalanceStrip({ balanceCents, recentTransactions, onViewHistory }: MpesaBalanceStripProps) {
  return (
    <div className="bg-white dark:bg-[#1e1e1e] border-b border-gray-100 dark:border-[#2a2a2a]">
      {/* Balance row */}
      <div className="flex items-center justify-between px-4 py-3">
        <div>
          <p className="text-[11px] text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wide mb-0.5">
            M-PESA Balance
          </p>
          <p className="text-[22px] font-bold text-[#16a34a] leading-none">
            {formatKES(balanceCents)}
          </p>
        </div>
        {onViewHistory && recentTransactions.length > 0 && (
          <button
            onClick={onViewHistory}
            className="text-xs text-[#16a34a] font-semibold hover:underline"
          >
            History
          </button>
        )}
      </div>

      {/* Recent mini list */}
      {recentTransactions.length > 0 && (
        <div className="px-4 pb-3 flex gap-3 overflow-x-auto scrollbar-hide">
          {[...recentTransactions]
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .slice(0, 4)
            .map((tx) => {
              const isCredit = tx.type === 'receive_money' || tx.type === 'update_balance';
              return (
                <div
                  key={tx.id}
                  className="flex items-center gap-2 bg-gray-50 dark:bg-[#2a2a2a] rounded-xl px-3 py-2 flex-shrink-0"
                >
                  <div className={cn(
                    'w-7 h-7 rounded-full flex items-center justify-center',
                    isCredit
                      ? 'bg-green-100 dark:bg-green-900/30 text-[#16a34a]'
                      : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                  )}>
                    {isCredit ? <ArrowDownLeft size={13} /> : <ArrowUpRight size={13} />}
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-gray-800 dark:text-gray-200">
                      {isCredit ? '+' : '-'}{formatKES(tx.amountCents)}
                    </p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500">
                      {formatConversationTimestamp(tx.timestamp)}
                    </p>
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}
