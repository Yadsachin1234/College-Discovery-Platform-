"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCompare } from "@/context/CompareContext";
import { GitCompare, X, ChevronUp, ChevronDown, Trash2 } from "lucide-react";

export default function CompareTray() {
  const { compareList, removeFromCompare, clearCompare } = useCompare();
  const [isOpen, setIsOpen] = useState(true);

  if (compareList.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-full max-w-sm sm:max-w-md overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 shadow-2xl shadow-slate-200 dark:shadow-none backdrop-blur-md transition-all duration-300">
      {/* Header */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-white cursor-pointer select-none"
      >
        <div className="flex items-center space-x-2">
          <GitCompare className="h-5 w-5 animate-pulse" />
          <span className="font-semibold text-sm">
            Comparison Bucket ({compareList.length} of 3)
          </span>
        </div>
        <div className="flex items-center space-x-2">
          {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </div>
      </div>

      {/* Content */}
      {isOpen && (
        <div className="p-4 space-y-4">
          <div className="space-y-3">
            {compareList.map((college) => (
              <div 
                key={college.id} 
                className="flex items-center justify-between rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-2.5"
              >
                <div className="flex items-center space-x-2.5 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={college.logoUrl} 
                    alt={college.name} 
                    className="h-8 w-8 rounded-lg object-cover bg-white ring-1 ring-slate-200 dark:ring-slate-800" 
                  />
                  <div className="overflow-hidden">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {college.name}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {college.city}, {college.state}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFromCompare(college.id);
                  }}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={clearCompare}
              className="flex items-center justify-center space-x-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Bucket</span>
            </button>
            <Link
              href="/compare"
              className="flex items-center justify-center space-x-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-500 transition-colors"
            >
              <span>Compare Now</span>
              <GitCompare className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
