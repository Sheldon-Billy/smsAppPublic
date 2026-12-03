'use client';

import React, { useState, useCallback } from 'react';
import type { TransactionType, TransactionInput, FeeEntry } from '@sms-app/core';
import { parseAmountToCents, formatKES, calculateFee, TRANSACTION_LABELS } from '@sms-app/core';
import { validateTransactionInput, isOutgoing } from '@sms-app/core';
import { cn } from '../ui/cn';

interface TransactionFormProps {
  type: TransactionType;
  currentBalance: number;
  fees: FeeEntry[];
  onSubmit: (input: TransactionInput) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

// ─── Shared field component ───────────────────────────────────────────────────

function Field({
  label,
  value,
  onChange,
  error,
  placeholder,
  inputMode,
  type = 'text',
  prefix,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
  inputMode?: React.InputHTMLAttributes<HTMLInputElement>['inputMode'];
  type?: string;
  prefix?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 text-sm font-semibold select-none pointer-events-none">
            {prefix}
          </span>
        )}
        <input
          type={type}
          inputMode={inputMode}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            'w-full rounded-xl border text-sm text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-[#2a2a2a] placeholder-gray-400 dark:placeholder-gray-500',
            'py-3 transition-colors duration-150 outline-none',
            'focus:ring-2 focus:ring-[#16a34a] focus:border-transparent focus:bg-white dark:focus:bg-[#1e1e1e]',
            prefix ? 'pl-11 pr-4' : 'px-4',
            error
              ? 'border-red-400 dark:border-red-500'
              : 'border-gray-200 dark:border-[#3a3a3a]'
          )}
        />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

// ─── Main form ────────────────────────────────────────────────────────────────

export function TransactionForm({
  type,
  currentBalance,
  fees,
  onSubmit,
  onCancel,
  isLoading = false,
}: TransactionFormProps) {
  const [fields, setFields] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = useCallback((key: string, val: string) => {
    setFields(f => ({ ...f, [key]: val }));
    setErrors(e => { const n = { ...e }; delete n[key]; return n; });
  }, []);

  const amountCents = parseAmountToCents(fields.amount ?? '') ?? 0;
  const feeCents = isOutgoing(type) ? calculateFee(amountCents, fees) : 0;
  const totalCents = amountCents + feeCents;
  const hasAmount = amountCents > 0;

  const buildInput = (): TransactionInput | null => {
    const amount = parseAmountToCents(fields.amount ?? '');
    if (!amount) return null;
    switch (type) {
      case 'send_money':
        return { type, amountCents: amount, recipientName: fields.recipientName ?? '', recipientPhone: fields.recipientPhone ?? '' };
      case 'pochi':
        return { type, amountCents: amount, businessName: fields.businessName ?? '' };
      case 'paybill':
        return { type, amountCents: amount, businessName: fields.businessName ?? '', paybillNumber: fields.paybillNumber ?? '', accountNumber: fields.accountNumber ?? '' };
      case 'buy_goods':
        return { type, amountCents: amount, merchantName: fields.merchantName ?? '', tillNumber: fields.tillNumber ?? '' };
      case 'receive_money':
        return { type, amountCents: amount, senderName: fields.senderName ?? '', senderPhone: fields.senderPhone ?? '' };
      case 'update_balance':
        return { type, amountCents: amount, senderName: fields.senderName ?? '', senderPhone: fields.senderPhone ?? '', note: fields.note };
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = buildInput();
    if (!input) { setErrors({ amount: 'Enter a valid amount.' }); return; }
    const validation = validateTransactionInput(input);
    if (!validation.valid) { setErrors(validation.errors); return; }
    if (isOutgoing(type) && totalCents > currentBalance) {
      setErrors({ amount: `Insufficient balance. You need ${formatKES(totalCents)} but have ${formatKES(currentBalance)}.` });
      return;
    }
    onSubmit(input);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Title */}
      <div className="flex items-center gap-2 pb-1 border-b border-gray-100 dark:border-[#2a2a2a]">
        <div className="w-7 h-7 rounded-full bg-[#16a34a] flex items-center justify-center">
          <span className="text-white text-[10px] font-black">M</span>
        </div>
        <p className="text-[15px] font-semibold text-gray-900 dark:text-gray-100">
          {TRANSACTION_LABELS[type]}
        </p>
      </div>

      {/* Amount */}
      <Field
        label="Amount"
        value={fields.amount ?? ''}
        onChange={v => updateField('amount', v)}
        error={errors.amount}
        placeholder="0.00"
        inputMode="decimal"
        type="number"
        prefix="Ksh"
      />

      {/* Type-specific fields */}
      {type === 'send_money' && (<>
        <Field label="Recipient Name" value={fields.recipientName ?? ''} onChange={v => updateField('recipientName', v)} error={errors.recipientName} placeholder="e.g. JOHN KAMAU" />
        <Field label="Phone Number" value={fields.recipientPhone ?? ''} onChange={v => updateField('recipientPhone', v)} error={errors.recipientPhone} placeholder="e.g. 0712345678" inputMode="tel" />
      </>)}

      {type === 'pochi' && (
        <Field label="Business Name" value={fields.businessName ?? ''} onChange={v => updateField('businessName', v)} error={errors.businessName} placeholder="e.g. MAMA MBOGA" />
      )}

      {type === 'paybill' && (<>
        <Field label="Business Name" value={fields.businessName ?? ''} onChange={v => updateField('businessName', v)} error={errors.businessName} placeholder="e.g. KENYA POWER" />
        <Field label="Paybill Number" value={fields.paybillNumber ?? ''} onChange={v => updateField('paybillNumber', v)} error={errors.paybillNumber} placeholder="e.g. 888880" inputMode="numeric" />
        <Field label="Account Number" value={fields.accountNumber ?? ''} onChange={v => updateField('accountNumber', v)} error={errors.accountNumber} placeholder="Your account ref" />
      </>)}

      {type === 'buy_goods' && (<>
        <Field label="Merchant Name" value={fields.merchantName ?? ''} onChange={v => updateField('merchantName', v)} error={errors.merchantName} placeholder="e.g. NAIVAS SUPERMARKET" />
        <Field label="Till Number" value={fields.tillNumber ?? ''} onChange={v => updateField('tillNumber', v)} error={errors.tillNumber} placeholder="e.g. 123456" inputMode="numeric" />
      </>)}

      {(type === 'receive_money' || type === 'update_balance') && (<>
        <Field label="Sender Name" value={fields.senderName ?? ''} onChange={v => updateField('senderName', v)} error={errors.senderName} placeholder="e.g. SAMUEL MWAMBA" />
        <Field label="Sender Phone" value={fields.senderPhone ?? ''} onChange={v => updateField('senderPhone', v)} error={errors.senderPhone} placeholder="e.g. 0703123456" inputMode="tel" />
      </>)}

      {/* Fee / balance summary */}
      {hasAmount && (
        <div className="rounded-xl bg-gray-50 dark:bg-[#2a2a2a] px-4 py-3 space-y-1.5">
          {isOutgoing(type) ? (<>
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>Amount</span><span>{formatKES(amountCents)}</span>
            </div>
            <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>Transaction cost</span>
              <span>{feeCents === 0 ? 'Ksh0.00' : formatKES(feeCents)}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold text-gray-900 dark:text-gray-100 border-t border-gray-200 dark:border-[#3a3a3a] pt-1.5">
              <span>Total deducted</span><span>{formatKES(totalCents)}</span>
            </div>
            <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500">
              <span>Balance after</span>
              <span className={totalCents > currentBalance ? 'text-red-500' : 'text-[#16a34a]'}>
                {totalCents > currentBalance ? 'Insufficient' : formatKES(currentBalance - totalCents)}
              </span>
            </div>
          </>) : (
            <div className="flex justify-between text-sm font-semibold text-[#16a34a]">
              <span>New balance</span><span>{formatKES(currentBalance + amountCents)}</span>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-3 rounded-xl bg-gray-100 dark:bg-[#2a2a2a] text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#3a3a3a] transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="flex-1 py-3 rounded-xl bg-[#16a34a] text-sm font-semibold text-white hover:bg-[#15803d] active:bg-[#166534] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Processing…' : 'Confirm'}
        </button>
      </div>
    </form>
  );
}
