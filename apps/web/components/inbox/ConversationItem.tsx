'use client';

import React from 'react';
import type { Conversation } from '@sms-app/core';
import { formatConversationTimestamp } from '@sms-app/core';
import { useAppStore } from '../../store';
import { cn } from '../ui/cn';

interface ConversationItemProps {
  conversation: Conversation;
  isActive?: boolean;
  onClick: () => void;
}

export function ConversationItem({ conversation, isActive, onClick }: ConversationItemProps) {
  const hasUnread = conversation.unreadCount > 0;
  const latestMessage = useAppStore(state => state.messages.reduce((latest, message) =>
    message.conversationId === conversation.id && (!latest || message.timestamp > latest.timestamp)
      ? message
      : latest,
  undefined as (typeof state.messages)[number] | undefined));

  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors duration-100',
        isActive
          ? 'bg-gray-100 dark:bg-[#2a2a2a]'
          : 'hover:bg-gray-50 dark:hover:bg-[#1e1e1e] active:bg-gray-100 dark:active:bg-[#2a2a2a]'
      )}
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        <div
          className="w-[52px] h-[52px] rounded-full flex items-center justify-center select-none"
          style={{ backgroundColor: conversation.avatarColor }}
        >
          <span className="text-white text-[15px] font-semibold">
            {conversation.avatarInitials.slice(0, 2).toUpperCase()}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 py-0.5">
        {/* Row 1: name + time */}
        <div className="flex items-baseline justify-between gap-2 mb-0.5">
          <span
            className={cn(
              'text-[15px] leading-tight truncate',
              hasUnread
                ? 'font-semibold text-gray-900 dark:text-white'
                : 'font-normal text-gray-800 dark:text-gray-200'
            )}
          >
            {conversation.senderName}
          </span>
          <span
            className={cn(
              'text-xs flex-shrink-0',
              hasUnread
                ? 'text-[#1a73e8] dark:text-[#4ade80] font-medium'
                : 'text-gray-400 dark:text-gray-500'
            )}
          >
            {formatConversationTimestamp(latestMessage?.timestamp ?? conversation.lastMessageTimestamp)}
          </span>
        </div>

        {/* Row 2: preview + badge */}
        <div className="flex items-center justify-between gap-2">
          <p
            className={cn(
              'text-[13px] leading-snug truncate',
              hasUnread
                ? 'text-gray-700 dark:text-gray-300'
                : 'text-gray-400 dark:text-gray-500'
            )}
          >
            {latestMessage?.body.split('\n')[0].slice(0, 80) ?? conversation.lastMessagePreview}
          </p>
          {hasUnread && (
            <span className="flex-shrink-0 min-w-[20px] h-[20px] rounded-full bg-[#1a73e8] dark:bg-[#16a34a] text-white text-[11px] font-semibold flex items-center justify-center px-1.5">
              {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
