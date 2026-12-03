'use client';

import React, { useState } from 'react';
import { useAppStore } from '../store';
import { InboxPane } from '../features/inbox/InboxPane';
import { ConversationPane } from '../features/conversation/ConversationPane';
import { Modal } from '../components/ui/Modal';
import { SettingsPane } from '../features/settings/SettingsPane';
import { cn } from '../components/ui/cn';

export function MessagingApp() {
  const activeId = useAppStore(s => s.activeConversationId);
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-white dark:bg-[#121212] flex">

      {/* ── Inbox pane ─────────────────────────────────────────────────────── */}
      {/* Full width on mobile; fixed 360px sidebar on md+ */}
      <div className={cn(
        'flex-shrink-0',
        'w-full md:w-[360px] lg:w-[400px]',
        'border-r border-gray-100 dark:border-[#2a2a2a]',
        activeId ? 'hidden md:flex' : 'flex',
        'flex-col'
      )}>
        <InboxPane onOpenSettings={() => setShowSettings(true)} />
      </div>

      {/* ── Conversation pane ──────────────────────────────────────────────── */}
      <div className={cn(
        'flex-1 min-w-0',
        activeId ? 'flex' : 'hidden md:flex',
        'flex-col'
      )}>
        <ConversationPane />
      </div>

      {/* Settings */}
      <Modal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        title="Settings"
        size="md"
      >
        <SettingsPane onClose={() => setShowSettings(false)} />
      </Modal>
    </div>
  );
}
