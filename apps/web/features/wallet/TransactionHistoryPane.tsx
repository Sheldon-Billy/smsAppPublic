'use client';

import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownLeft, Search } from 'lucide-react';
import type { Transaction } from '@sms-app/core';
import { formatKES, formatMpesaDateTime, TRANSACTION_LABELS } from '@sms-app/core';
import { cn } from '../../components/ui/cn';

interface TransactionHistoryPaneProps {
  transactions: Transaction[];
  balanceCents: number;
}

export function TransactionHistoryPane({ transactions }: TransactionHistoryPaneProps) {
  const [search, setSearch] = useState('');

  const sorted = [...transactions].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const filtered = search.trim()
    ? sorted.filter(t =>
        t.reference.toLowerCase().includes(search.toLowerCase()) ||
        TRANSACTION_LABELS[t.type].toLowerCase().includes(search.toLowerCase()) ||
        (t.recipientName ?? '').toLowerCase().includes(search.toLowerCase()) ||
        (t.senderName ?? '').toLowerCase().includes(search.toLowerCase()) ||
        (t.businessName ?? '').toLowerCase().includes(search.toLowerCase()) ||
        (t.merchantName ?? '').toLowerCase().includes(search.toLowerCase())
      )
    : sorted;

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-[#2a2a2a] flex items-center justify-center">
          <ArrowUpRight size={22} className="text-gray-400" />
        </div>
        <p className="text-sm text-gray-400 dark:text-gray-500">No transactions yet</p>
        <p className="text-xs text-gray-300 dark:text-gray-600">Use the + button to create a transaction</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search transactions…"
          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-gray-100 dark:bg-[#2a2a2a] text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 outline-none focus:ring-2 focus:ring-[#16a34a]"
        />
      </div>

      {/* List */}
      <div className="max-h-[55vh] overflow-y-auto scrollbar-hide space-y-2">
        {filtered.length === 0 ? (
          <p className="text-sm text-center text-gray-400 py-6">No matching transactions</p>
        ) : (
          filtered.map(tx => {
            const isCredit = tx.type === 'receive_money' || tx.type === 'update_balance';
            const party =
              tx.recipientName ??
              tx.senderName ??
              tx.businessName ??
              tx.merchantName ??
              '—';

            return (
              <div
                key={tx.id}
                className="flex items-center gap-3 px-3 py-3 rounded-xl bg-gray-50 dark:bg-[#2a2a2a] border border-gray-100 dark:border-[#3a3a3a]"
              >
                <div className={cn(
                  'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0',
                  isCredit
                    ? 'bg-green-100 dark:bg-green-900/30 text-[#16a34a] dark:text-green-400'
                    : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                )}>
                  {isCredit ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate">
                    {TRANSACTION_LABELS[tx.type]}
                  </p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">{party}</p>
                  <p className="text-[10px] text-gray-400 dark:text-gray-500">
                    {formatMpesaDateTime(tx.timestamp)}
                  </p>
                  <p className="text-[10px] font-mono text-gray-300 dark:text-gray-600">{tx.reference}</p>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className={cn(
                    'text-sm font-bold',
                    isCredit ? 'text-[#16a34a] dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  )}>
                    {isCredit ? '+' : '-'}{formatKES(tx.amountCents)}
                  </p>
                  {tx.feeCents > 0 && (
                    <p className="text-[10px] text-gray-400">cost {formatKES(tx.feeCents)}</p>
                  )}
                  <p className="text-[10px] text-gray-500 dark:text-gray-500">bal {formatKES(tx.balanceAfter)}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
