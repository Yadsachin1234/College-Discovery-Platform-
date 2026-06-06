"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface CompareCollege {
  id: number;
  name: string;
  slug: string;
  logoUrl: string;
  fees: number;
  rating: number;
  location: string;
  placementMedian: number;
  placementHighest: number;
  state: string;
  city: string;
}

interface CompareContextType {
  compareList: CompareCollege[];
  addToCompare: (college: CompareCollege) => boolean;
  removeFromCompare: (id: number) => void;
  clearCompare: () => void;
  isComparing: (id: number) => boolean;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [compareList, setCompareList] = useState<CompareCollege[]>([]);

  // Load comparison list from localStorage if it exists (on client side)
  useEffect(() => {
    const saved = localStorage.getItem("college_compare_list");
    if (saved) {
      try {
        setCompareList(JSON.parse(saved));
      } catch (err) {
        console.error("Failed to parse compare list:", err);
      }
    }
  }, []);

  const saveToStorage = (newList: CompareCollege[]) => {
    setCompareList(newList);
    localStorage.setItem("college_compare_list", JSON.stringify(newList));
  };

  const addToCompare = (college: CompareCollege): boolean => {
    // Check if already in list
    if (compareList.some((item) => item.id === college.id)) {
      return true;
    }

    if (compareList.length >= 3) {
      return false; // Limit to 3 colleges
    }

    const newList = [...compareList, college];
    saveToStorage(newList);
    return true;
  };

  const removeFromCompare = (id: number) => {
    const newList = compareList.filter((item) => item.id !== id);
    saveToStorage(newList);
  };

  const clearCompare = () => {
    saveToStorage([]);
  };

  const isComparing = (id: number): boolean => {
    return compareList.some((item) => item.id === id);
  };

  return (
    <CompareContext.Provider
      value={{
        compareList,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isComparing,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (context === undefined) {
    throw new Error("useCompare must be used within a CompareProvider");
  }
  return context;
}
