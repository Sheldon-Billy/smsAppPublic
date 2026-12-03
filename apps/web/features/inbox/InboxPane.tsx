'use client';

import React, { useState } from 'react';
import { Settings, Search, X, MessageSquare } from 'lucide-react';
import { useAppStore, selectFilteredConversations } from '../../store';
import { ConversationItem } from '../../components/inbox/ConversationItem';
import { cn } from '../../components/ui/cn';

interface InboxPaneProps {
  onOpenSettings?: () => void;
}

export function InboxPane({ onOpenSettings }: InboxPaneProps) {
  const conversations = useAppStore(selectFilteredConversations);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const activeId = useAppStore((s) => s.activeConversationId);
  const setSearchQuery = useAppStore((s) => s.setSearchQuery);
  const setActiveConversation = useAppStore((s) => s.setActiveConversation);

  const [searchOpen, setSearchOpen] = useState(false);

  const openSearch = () => setSearchOpen(true);
  const closeSearch = () => { setSearchOpen(false); setSearchQuery(''); };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#121212]">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 dark:border-[#2a2a2a]">
        {searchOpen ? (
          /* Search mode */
          <>
            <div className="flex-1 flex items-center bg-gray-100 dark:bg-[#2a2a2a] rounded-full px-3 py-2 gap-2">
              <Search size={15} className="text-gray-400 flex-shrink-0" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search in messages…"
                className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              onClick={closeSearch}
              className="ml-1 text-sm text-gray-500 dark:text-gray-400 font-medium whitespace-nowrap hover:text-gray-700 dark:hover:text-gray-200"
            >
              Cancel
            </button>
          </>
        ) : (
          /* Normal mode */
          <>
            <h1 className="flex-1 text-[18px] font-semibold text-gray-900 dark:text-gray-100 tracking-tight">
              Messages
            </h1>
            <button
              onClick={openSearch}
              className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#2a2a2a] transition-colors"
              aria-label="Search"
            >
              <Search size={20} />
            </button>
            <button
              onClick={onOpenSettings}
              className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#2a2a2a] transition-colors"
              aria-label="Settings"
            >
              <Settings size={20} />
            </button>
          </>
        )}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-8 py-16">
            <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-[#2a2a2a] flex items-center justify-center">
              <MessageSquare size={28} className="text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-sm text-gray-400 dark:text-gray-500">
              {searchQuery ? `No results for "${searchQuery}"` : 'No messages'}
            </p>
          </div>
        ) : (
          conversations.map((conv) => (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              isActive={conv.id === activeId}
              onClick={() => setActiveConversation(conv.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
