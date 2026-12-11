import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { Moto } from '../types';

interface CompareContextProps {
  compareIds: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  isComparing: (id: string) => boolean;
}

const CompareContext = createContext<CompareContextProps | undefined>(undefined);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const toggleCompare = (id: string) => {
    setCompareIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(i => i !== id);
      }
      if (prev.length < 2) {
        return [...prev, id];
      }
      return prev; // Maximum 2
    });
  };

  const clearCompare = () => setCompareIds([]);
  
  const isComparing = (id: string) => compareIds.includes(id);

  return (
    <CompareContext.Provider value={{ compareIds, toggleCompare, clearCompare, isComparing }}>
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (context === undefined) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return context;
}
