'use client';

import React, { createContext, useContext, useState } from 'react';

type TabType = 'book' | 'pnr' | 'schedule';

interface SearchState {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  fromCode: string;
  toCode: string;
  date: string;
  travelClass: string;
  quota: 'General' | 'Tatkal';
  pnr: string;
  trainNumber: string;
  setFromCode: (code: string) => void;
  setToCode: (code: string) => void;
  setDate: (date: string) => void;
  setTravelClass: (cls: string) => void;
  setQuota: (q: 'General' | 'Tatkal') => void;
  setPnr: (pnr: string) => void;
  setTrainNumber: (num: string) => void;
  swapStations: () => void;
}

const DEFAULT_DATE = '2026-12-15';

const SearchContext = createContext<SearchState | undefined>(undefined);

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<TabType>('book');
  const [fromCode, setFromCode] = useState('NDLS');
  const [toCode, setToCode] = useState('MMCT');
  const [date, setDate] = useState(DEFAULT_DATE);
  const [travelClass, setTravelClass] = useState('ALL');
  const [quota, setQuota] = useState<'General' | 'Tatkal'>('General');
  const [pnr, setPnr] = useState('');
  const [trainNumber, setTrainNumber] = useState('');

  const swapStations = () => {
    setFromCode((prev) => {
      const next = toCode;
      setToCode(prev);
      return next;
    });
  };

  return (
    <SearchContext.Provider
      value={{
        activeTab,
        setActiveTab,
        fromCode,
        toCode,
        date,
        travelClass,
        quota,
        pnr,
        trainNumber,
        setFromCode,
        setToCode,
        setDate,
        setTravelClass,
        setQuota,
        setPnr,
        setTrainNumber,
        swapStations,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
}

export function useSearchStore(): SearchState {
  const ctx = useContext(SearchContext);
  if (!ctx) {
    throw new Error('useSearchStore must be used within a SearchProvider');
  }
  return ctx;
}
