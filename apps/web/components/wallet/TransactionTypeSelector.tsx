'use client';

import React from 'react';
import {
  ArrowUpRight,
  Store,
  Receipt,
  ShoppingCart,
  ArrowDownLeft,
  WalletMinimal,
} from 'lucide-react';
import type { TransactionType } from '@sms-app/core';
import { cn } from '../ui/cn';

interface TransactionOption {
  type: TransactionType;
  icon: React.ReactNode;
  title: string;
  description: string;
  iconBg: string;
  iconColor: string;
}

const OPTIONS: TransactionOption[] = [
  {
    type: 'send_money',
    icon: <ArrowUpRight size={18} />,
    title: 'Send Money',
    description: 'Send to mobile number',
    iconBg: 'bg-blue-50 dark:bg-blue-900/20',
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
  {
    type: 'pochi',
    icon: <Store size={18} />,
    title: 'Pochi la Biashara',
    description: 'Pay business wallet',
    iconBg: 'bg-purple-50 dark:bg-purple-900/20',
    iconColor: 'text-purple-600 dark:text-purple-400',
  },
  {
    type: 'paybill',
    icon: <Receipt size={18} />,
    title: 'Paybill',
    description: 'Pay bills & utilities',
    iconBg: 'bg-orange-50 dark:bg-orange-900/20',
    iconColor: 'text-orange-600 dark:text-orange-400',
  },
  {
    type: 'buy_goods',
    icon: <ShoppingCart size={18} />,
    title: 'Buy Goods',
    description: 'Pay at merchant till',
    iconBg: 'bg-pink-50 dark:bg-pink-900/20',
    iconColor: 'text-pink-600 dark:text-pink-400',
  },
  {
    type: 'receive_money',
    icon: <ArrowDownLeft size={18} />,
    title: 'Receive Money',
    description: 'Log received funds',
    iconBg: 'bg-green-50 dark:bg-green-900/20',
    iconColor: 'text-[#16a34a] dark:text-green-400',
  },
  {
    type: 'update_balance',
    icon: <WalletMinimal size={18} />,
    title: 'Update Balance',
    description: 'Top up your M-PESA',
    iconBg: 'bg-teal-50 dark:bg-teal-900/20',
    iconColor: 'text-teal-600 dark:text-teal-400',
  },
];

interface TransactionTypeSelectorProps {
  onSelect: (type: TransactionType) => void;
}

export function TransactionTypeSelector({ onSelect }: TransactionTypeSelectorProps) {
  return (
    <div className="flex flex-col gap-1">
      {OPTIONS.map((opt) => (
        <button
          key={opt.type}
          onClick={() => onSelect(opt.type)}
          className={cn(
            'flex items-center gap-3 w-full px-3 py-3 rounded-xl text-left',
            'hover:bg-gray-50 dark:hover:bg-[#2a2a2a]',
            'active:scale-[0.98] transition-all duration-100'
          )}
        >
          <div className={cn(
            'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0',
            opt.iconBg,
            opt.iconColor
          )}>
            {opt.icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-medium text-gray-900 dark:text-gray-100">{opt.title}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{opt.description}</p>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-300 dark:text-gray-600 flex-shrink-0">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      ))}
    </div>
  );
}
