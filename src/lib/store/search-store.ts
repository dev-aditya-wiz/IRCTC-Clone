import { create } from 'zustand';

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

export const useSearchStore = create<SearchState>((set) => ({
  activeTab: 'book',
  setActiveTab: (tab) => set({ activeTab: tab }),
  fromCode: 'NDLS',
  toCode: 'MMCT',
  date: DEFAULT_DATE,
  travelClass: '3A',
  quota: 'General',
  pnr: '',
  trainNumber: '',
  setFromCode: (code) => set({ fromCode: code }),
  setToCode: (code) => set({ toCode: code }),
  setDate: (date) => set({ date }),
  setTravelClass: (cls) => set({ travelClass: cls }),
  setQuota: (q) => set({ quota: q }),
  setPnr: (pnr) => set({ pnr }),
  setTrainNumber: (num) => set({ trainNumber: num }),
  swapStations: () => set((s) => ({ fromCode: s.toCode, toCode: s.fromCode })),
}));
