'use client';

import React, { useState } from 'react';
import { Copy, Trash2 } from 'lucide-react';
import type { Message } from '@sms-app/core';
import { cn } from '../ui/cn';

interface MessageCardProps {
  message: Message;
  isWallet?: boolean;
  onDelete?: (id: string) => void;
}

export function MessageCard({ message, isWallet = false, onDelete }: MessageCardProps) {
  const [showActions, setShowActions] = useState(false);

  // Wallet/automated messages are always shown as incoming (from sender)
  // so they always appear on the left with no outgoing bubble style
  const isIncoming = message.isIncoming || isWallet;

  const time = new Date(message.timestamp).toLocaleTimeString('en-KE', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).replace(/^(\d):/, '0$1:').toUpperCase();

  const handleCopy = () => {
    navigator.clipboard.writeText(message.body);
    setShowActions(false);
  };

  return (
    <div className={cn('flex mb-1', isIncoming ? 'justify-start' : 'justify-end')}>
      <div className="relative max-w-[88%] sm:max-w-[75%]">
        {/* Bubble */}
        <button
          className={cn(
            'text-left w-full px-3 py-2 text-[13.5px] leading-[1.55] whitespace-pre-wrap break-words',
            'transition-opacity duration-100 select-text cursor-default',
            isIncoming
              ? 'bg-white dark:bg-[#1e1e1e] text-gray-800 dark:text-gray-200 rounded-2xl rounded-tl-sm shadow-sm border border-gray-100 dark:border-[#2a2a2a]'
              : 'bg-[#dcf8c6] dark:bg-[#005c4b] text-gray-900 dark:text-gray-100 rounded-2xl rounded-tr-sm',
            showActions && 'opacity-80'
          )}
          onClick={() => setShowActions((s) => !s)}
          onContextMenu={(e) => { e.preventDefault(); setShowActions((s) => !s); }}
        >
          {message.body}
        </button>

        {/* Timestamp */}
        <p className={cn(
          'text-[10px] mt-0.5 px-1',
          isIncoming ? 'text-left text-gray-400 dark:text-gray-500' : 'text-right text-gray-500 dark:text-gray-500'
        )}>
          {time}
        </p>

        {/* Quick actions popup */}
        {showActions && (
          <>
            <div
              className={cn(
                'absolute z-20 flex items-center bg-white dark:bg-[#2a2a2a] border border-gray-200 dark:border-[#3a3a3a] shadow-xl rounded-2xl px-1 py-1 gap-0.5',
                isIncoming ? 'left-0 bottom-full mb-1' : 'right-0 bottom-full mb-1'
              )}
            >
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#3a3a3a] rounded-xl transition-colors"
              >
                <Copy size={13} /> Copy
              </button>
              {onDelete && (
                <button
                  onClick={() => { onDelete(message.id); setShowActions(false); }}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
                >
                  <Trash2 size={13} /> Delete
                </button>
              )}
            </div>
            <div className="fixed inset-0 z-[10]" onClick={() => setShowActions(false)} aria-hidden />
          </>
        )}
      </div>
    </div>
  );
}
