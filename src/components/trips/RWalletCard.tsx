'use client';

import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';

import { useTheme } from '@/context/ThemeContext';
import { useWallet } from '@/context/WalletContext';
import { cn } from '@/lib/utils';

export function RWalletCard() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { balance, transactions, topUpWallet } = useWallet();
  const [recentUtr, setRecentUtr] = useState<string | null>(null);

  const handleTopUp = (amount: 500 | 1000) => {
    const tx = topUpWallet(amount);
    setRecentUtr(tx.refId);
    toast.success(`₹${amount.toLocaleString('en-IN')} added to R-Wallet`, {
      description: `UPI Simulator Instant Deposit · Ref ${tx.refId}`,
    });
  };

  return (
    <aside
      aria-label="Bharat Rail R-Wallet"
      className={cn(
        'premium-card p-5 space-y-5 lg:sticky lg:top-24',
        isDark
          ? 'bg-[#131C31]/95 border-[#E8C166]/25'
          : 'bg-white border-[#E5E7EB]'
      )}
    >
      {/* Card Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-xl border shrink-0',
              isDark
                ? 'bg-[#E8C166]/15 border-[#E8C166]/35 text-[#E8C166]'
                : 'bg-[#F4F7FC] border-slate-200 text-[#0F1E3D]'
            )}
          >
            <Wallet size={19} />
          </div>
          <div>
            <span
              className={cn(
                'block text-[10px] font-bold uppercase tracking-[0.14em]',
                isDark ? 'text-[#E8C166]' : 'text-[#D97706]'
              )}
            >
              Bharat Rail R-Wallet
            </span>
            <h2 className="text-base font-extrabold tracking-tight">
              Instant Rail Pay
            </h2>
          </div>
        </div>

        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold border',
            isDark
              ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          )}
        >
          <ShieldCheck size={11} />
          KYC Verified
        </span>
      </div>

      {/* Balance Panel */}
      <div
        className={cn(
          'rounded-2xl border p-4 space-y-3',
          isDark
            ? 'bg-gradient-to-br from-[#0B1120] via-[#131C31] to-[#1A2742] border-[#E8C166]/30'
            : 'bg-gradient-to-br from-[#0F1E3D] via-[#14264C] to-[#1D3566] border-transparent text-white'
        )}
      >
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-300 font-medium">Available Balance</span>
          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#E8C166]">
            <Sparkles size={11} />
            3% UTS Rebate Active
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <p className="text-3xl font-extrabold font-mono tracking-tight tabular-nums text-white">
            ₹{balance.toLocaleString('en-IN')}
          </p>
          <span className="text-[11px] font-mono text-slate-300">
            Zero Gateway Fee
          </span>
        </div>

        {recentUtr && (
          <p className="text-[10.5px] font-mono text-emerald-300 truncate">
            Last UPI Deposit: {recentUtr}
          </p>
        )}

        {/* Quick UPI Top-Up Simulator */}
        <div className="pt-1">
          <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-300 mb-2">
            Quick UPI Top-Up Simulator
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleTopUp(500)}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 text-xs font-extrabold transition-all cursor-pointer active:scale-[0.98]',
                isDark
                  ? 'bg-[#E8C166] text-[#0B1120] hover:bg-[#F3D58D]'
                  : 'bg-white text-[#0F1E3D] hover:bg-[#F4F7FC]'
              )}
            >
              <Plus size={13} strokeWidth={2.75} />
              <span>₹500</span>
            </button>
            <button
              type="button"
              onClick={() => handleTopUp(1000)}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 text-xs font-extrabold transition-all cursor-pointer active:scale-[0.98]',
                isDark
                  ? 'bg-white/10 text-[#E8C166] border border-[#E8C166]/40 hover:bg-white/15'
                  : 'bg-[#D97706] text-white hover:bg-[#B45309]'
              )}
            >
              <Plus size={13} strokeWidth={2.75} />
              <span>₹1,000</span>
            </button>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Transaction History
          </h3>
          <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
            {transactions.length} entries
          </span>
        </div>

        <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
          {transactions.map((tx) => {
            const isCredit = tx.type === 'CREDIT';
            return (
              <div
                key={tx.id}
                className={cn(
                  'rounded-xl border p-3 flex items-start justify-between gap-3 transition-colors',
                  isDark
                    ? 'bg-[#0B1120]/65 border-white/10'
                    : 'bg-[#F4F7FC] border-slate-200/80'
                )}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className={cn(
                      'mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg shrink-0',
                      tx.mode === 'REFUND'
                        ? isDark
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-emerald-100 text-emerald-700'
                        : isCredit
                          ? isDark
                            ? 'bg-[#E8C166]/15 text-[#E8C166]'
                            : 'bg-amber-100 text-[#B45309]'
                          : isDark
                            ? 'bg-slate-800 text-slate-300'
                            : 'bg-slate-200/70 text-[#0F1E3D]'
                    )}
                  >
                    {tx.mode === 'REFUND' ? (
                      <RotateCcw size={13} />
                    ) : isCredit ? (
                      <ArrowDownLeft size={14} />
                    ) : (
                      <ArrowUpRight size={14} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{tx.title}</p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">
                      {tx.subtitle}
                    </p>
                    <p className="text-[10px] font-mono text-[var(--text-muted)] mt-0.5 tabular-nums">
                      {tx.timestamp} · {tx.refId}
                    </p>
                  </div>
                </div>

                <span
                  className={cn(
                    'text-xs font-extrabold font-mono tabular-nums shrink-0',
                    isCredit
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : isDark
                        ? 'text-slate-200'
                        : 'text-[#0F1E3D]'
                  )}
                >
                  {isCredit ? '+' : '-'}₹{Math.abs(tx.amount).toLocaleString('en-IN')}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
