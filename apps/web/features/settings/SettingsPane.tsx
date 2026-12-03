'use client';

import React, { useState } from 'react';
import { Sun, Moon, Monitor, RotateCcw, ChevronRight, Smartphone } from 'lucide-react';
import { useAppStore } from '../../store';
import { Modal } from '../../components/ui/Modal';
import { formatKES } from '@sms-app/core';
import { cn } from '../../components/ui/cn';

interface SettingsPaneProps {
  onClose?: () => void;
}

type ThemeOption = 'light' | 'dark' | 'system';

const THEME_OPTIONS: { value: ThemeOption; label: string; icon: React.ReactNode }[] = [
  { value: 'light', label: 'Light', icon: <Sun size={16} /> },
  { value: 'dark', label: 'Dark', icon: <Moon size={16} /> },
  { value: 'system', label: 'System', icon: <Monitor size={16} /> },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest px-1 mb-2">
      {children}
    </p>
  );
}

function SettingRow({ label, sublabel, value, onClick, danger }: {
  label: string;
  sublabel?: string;
  value?: string;
  onClick?: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={cn(
        'flex items-center justify-between w-full px-4 py-3.5 bg-white dark:bg-[#1e1e1e] text-left',
        onClick && 'hover:bg-gray-50 dark:hover:bg-[#2a2a2a] transition-colors',
        !onClick && 'cursor-default'
      )}
    >
      <div>
        <p className={cn('text-sm font-medium', danger ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-gray-100')}>
          {label}
        </p>
        {sublabel && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{sublabel}</p>}
      </div>
      {value && <span className="text-sm text-gray-500 dark:text-gray-400">{value}</span>}
      {onClick && !value && <ChevronRight size={15} className="text-gray-300 dark:text-gray-600" />}
    </button>
  );
}

export function SettingsPane({ onClose }: SettingsPaneProps) {
  const settings = useAppStore(s => s.settings);
  const updateSettings = useAppStore(s => s.updateSettings);
  const resetApp = useAppStore(s => s.resetApp);
  const balanceCents = useAppStore(s => s.balanceCents);
  const transactions = useAppStore(s => s.transactions);

  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleReset = () => {
    resetApp();
    setShowResetConfirm(false);
    onClose?.();
  };

  return (
    <div className="flex flex-col gap-5 pb-2">

      {/* Appearance */}
      <div>
        <SectionLabel>Appearance</SectionLabel>
        <div className="grid grid-cols-3 gap-2">
          {THEME_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => updateSettings({ theme: opt.value })}
              className={cn(
                'flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs font-medium transition-all',
                settings.theme === opt.value
                  ? 'border-[#16a34a] bg-green-50 dark:bg-green-900/20 text-[#16a34a] dark:text-green-400'
                  : 'border-gray-200 dark:border-[#2a2a2a] text-gray-500 dark:text-gray-400 bg-white dark:bg-[#1e1e1e] hover:bg-gray-50 dark:hover:bg-[#2a2a2a]'
              )}
            >
              {opt.icon}
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* M-PESA Wallet */}
      <div>
        <SectionLabel>M-PESA</SectionLabel>
        <div className="rounded-xl border border-gray-100 dark:border-[#2a2a2a] overflow-hidden divide-y divide-gray-100 dark:divide-[#2a2a2a]">
          <SettingRow
            label="Current Balance"
            sublabel={`${transactions.length} transaction${transactions.length !== 1 ? 's' : ''}`}
            value={formatKES(balanceCents)}
          />
        </div>
      </div>

      {/* Messages */}
      <div>
        <SectionLabel>Messages</SectionLabel>
        <div className="rounded-xl border border-gray-100 dark:border-[#2a2a2a] overflow-hidden">
          <SettingRow
            label="Restore sample messages"
            sublabel="Reset inbox to default conversations"
            onClick={() => setShowResetConfirm(true)}
          />
        </div>
      </div>

      {/* About */}
      <div>
        <SectionLabel>About</SectionLabel>
        <div className="rounded-xl border border-gray-100 dark:border-[#2a2a2a] overflow-hidden divide-y divide-gray-100 dark:divide-[#2a2a2a]">
          <SettingRow label="App" value="SMS Messages" />
          <SettingRow label="Version" value="1.0.0" />
          <SettingRow label="Platform" value="Web" />
        </div>
      </div>

      {/* Reset */}
      <div>
        <SectionLabel>Data</SectionLabel>
        <div className="rounded-xl border border-gray-100 dark:border-[#2a2a2a] overflow-hidden">
          <SettingRow
            label="Reset everything"
            sublabel="Restore Ksh2,000.00 balance and default messages"
            onClick={() => setShowResetConfirm(true)}
            danger
          />
        </div>
      </div>

      {/* Reset confirmation */}
      <Modal
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        title="Reset App"
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
            This will restore your starting balance of <strong className="text-gray-900 dark:text-gray-100">Ksh2,000.00</strong>, reset all conversations to default, and clear all transaction history.
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">This cannot be undone.</p>
          <div className="flex gap-3">
            <button
              onClick={() => setShowResetConfirm(false)}
              className="flex-1 py-2.5 rounded-xl bg-gray-100 dark:bg-[#2a2a2a] text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#3a3a3a] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleReset}
              className="flex-1 py-2.5 rounded-xl bg-red-600 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
