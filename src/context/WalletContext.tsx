'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface WalletTransaction {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  type: 'CREDIT' | 'DEBIT';
  mode: 'UPI' | 'R-WALLET' | 'REFUND';
  refId: string;
  timestamp: string;
}

interface WalletStateSnapshot {
  balance: number;
  transactions: WalletTransaction[];
}

const DEFAULT_WALLET_STATE: WalletStateSnapshot = {
  balance: 1240,
  transactions: [
    {
      id: 'tx_upi_1000',
      title: 'UPI Top-Up via BHIM / GPay',
      subtitle: 'Instant R-Wallet Deposit · Zero Fee',
      amount: 1000,
      type: 'CREDIT',
      mode: 'UPI',
      refId: 'UTR432198745102',
      timestamp: '15 Dec, 06:40 PM',
    },
    {
      id: 'tx_uts_ndls',
      title: 'UTS Platform Ticket · NDLS',
      subtitle: '2 Passengers · 3% R-Wallet Rebate',
      amount: -19,
      type: 'DEBIT',
      mode: 'R-WALLET',
      refId: 'UTS-908142',
      timestamp: '14 Dec, 09:15 AM',
    },
    {
      id: 'tx_refund_590',
      title: 'Refund Credited · PNR 590-1128473',
      subtitle: '20902 Tejas Shatabdi Exp (MMCT → ST)',
      amount: 1380,
      type: 'CREDIT',
      mode: 'REFUND',
      refId: 'RF-59011284',
      timestamp: '12 Dec, 02:10 PM',
    },
    {
      id: 'tx_uts_mmct',
      title: 'Unreserved UTS · MMCT → ST',
      subtitle: '1 Passenger · II-Class Superfast',
      amount: -97,
      type: 'DEBIT',
      mode: 'R-WALLET',
      refId: 'UTS-884120',
      timestamp: '10 Dec, 05:30 PM',
    },
  ],
};

interface WalletContextValue {
  balance: number;
  transactions: WalletTransaction[];
  topUpWallet: (amount: 500 | 1000) => WalletTransaction;
  payWithWallet: (
    amount: number,
    title: string,
    subtitle: string,
    refId: string
  ) => { ok: boolean; error?: string; tx?: WalletTransaction };
  creditRefund: (
    amount: number,
    title: string,
    subtitle: string,
    refId: string
  ) => WalletTransaction;
}

const WalletContext = createContext<WalletContextValue>({
  balance: DEFAULT_WALLET_STATE.balance,
  transactions: DEFAULT_WALLET_STATE.transactions,
  topUpWallet: () => DEFAULT_WALLET_STATE.transactions[0],
  payWithWallet: () => ({ ok: false, error: 'Wallet context not mounted' }),
  creditRefund: () => DEFAULT_WALLET_STATE.transactions[2],
});

const STORAGE_KEY = 'irctc_rwallet_v1';

function formatNowLabel(): string {
  try {
    return new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return 'Just now';
  }
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [wallet, setWallet] = useState<WalletStateSnapshot>(DEFAULT_WALLET_STATE);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<WalletStateSnapshot>;
      if (
        typeof parsed.balance === 'number' &&
        Number.isFinite(parsed.balance) &&
        Array.isArray(parsed.transactions)
      ) {
        const frame = window.requestAnimationFrame(() => {
          setWallet({
            balance: parsed.balance as number,
            transactions: parsed.transactions as WalletTransaction[],
          });
        });
        return () => window.cancelAnimationFrame(frame);
      }
    } catch {
      // Ignore malformed storage
    }
    return undefined;
  }, []);

  const persist = useCallback((next: WalletStateSnapshot) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const topUpWallet = useCallback(
    (amount: 500 | 1000): WalletTransaction => {
      const utr = `UTR${Math.floor(400000000000 + Math.random() * 599999999999)}`;
      const tx: WalletTransaction = {
        id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: `UPI Top-Up (+₹${amount.toLocaleString('en-IN')})`,
        subtitle: 'Instant UPI Simulator · Zero Convenience Fee',
        amount,
        type: 'CREDIT',
        mode: 'UPI',
        refId: utr,
        timestamp: formatNowLabel(),
      };

      setWallet((prev) => {
        const next: WalletStateSnapshot = {
          balance: prev.balance + amount,
          transactions: [tx, ...prev.transactions].slice(0, 20),
        };
        persist(next);
        return next;
      });
      return tx;
    },
    [persist]
  );

  const payWithWallet = useCallback(
    (amount: number, title: string, subtitle: string, refId: string) => {
      if (amount <= 0) {
        return { ok: false, error: 'Invalid R-Wallet debit amount.' };
      }
      if (wallet.balance < amount) {
        return {
          ok: false,
          error: `Insufficient R-Wallet balance (₹${wallet.balance.toLocaleString('en-IN')} available). Top up via UPI on My Trips.`,
        };
      }

      const tx: WalletTransaction = {
        id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title,
        subtitle,
        amount: -amount,
        type: 'DEBIT',
        mode: 'R-WALLET',
        refId,
        timestamp: formatNowLabel(),
      };

      setWallet((prev) => {
        const next: WalletStateSnapshot = {
          balance: Math.max(0, prev.balance - amount),
          transactions: [tx, ...prev.transactions].slice(0, 20),
        };
        persist(next);
        return next;
      });

      return { ok: true, tx };
    },
    [wallet.balance, persist]
  );

  const creditRefund = useCallback(
    (amount: number, title: string, subtitle: string, refId: string): WalletTransaction => {
      const tx: WalletTransaction = {
        id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title,
        subtitle,
        amount,
        type: 'CREDIT',
        mode: 'REFUND',
        refId,
        timestamp: formatNowLabel(),
      };
      setWallet((prev) => {
        const next: WalletStateSnapshot = {
          balance: prev.balance + amount,
          transactions: [tx, ...prev.transactions].slice(0, 20),
        };
        persist(next);
        return next;
      });
      return tx;
    },
    [persist]
  );

  return (
    <WalletContext.Provider
      value={{
        balance: wallet.balance,
        transactions: wallet.transactions,
        topUpWallet,
        payWithWallet,
        creditRefund,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export const useWallet = () => useContext(WalletContext);
