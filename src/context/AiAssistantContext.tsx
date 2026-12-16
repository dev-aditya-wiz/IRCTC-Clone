'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';

interface AiAssistantContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  pendingPrompt: string | null;
  clearPendingPrompt: () => void;
  openAssistant: (initialPrompt?: string) => void;
}

const AiAssistantContext = createContext<AiAssistantContextValue>({
  open: false,
  setOpen: () => {},
  pendingPrompt: null,
  clearPendingPrompt: () => {},
  openAssistant: () => {},
});

export function AiAssistantProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  const openAssistant = useCallback((initialPrompt?: string) => {
    if (initialPrompt?.trim()) {
      setPendingPrompt(initialPrompt.trim());
    }
    setOpen(true);
  }, []);

  const clearPendingPrompt = useCallback(() => {
    setPendingPrompt(null);
  }, []);

  return (
    <AiAssistantContext.Provider
      value={{
        open,
        setOpen,
        pendingPrompt,
        clearPendingPrompt,
        openAssistant,
      }}
    >
      {children}
    </AiAssistantContext.Provider>
  );
}

export const useAiAssistant = () => useContext(AiAssistantContext);
