"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useCompare, CompareCollege } from "@/context/CompareContext";
import { 
  User as UserIcon, 
  MapPin, 
  IndianRupee, 
  Star, 
  Heart, 
  GitCompare, 
  Trash2, 
  ArrowRight, 
  Calendar,
  Loader2,
  AlertCircle
} from "lucide-react";

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { addToCompare, clearCompare } = useCompare();
  const router = useRouter();

  // Data states
  const [savedColleges, setSavedColleges] = useState<any[]>([]);
  const [savedComparisons, setSavedComparisons] = useState<any[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Authenticate user & load lists
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    async function loadDashboardData() {
      if (!user) return;
      setDataLoading(true);
      try {
        const [collegesRes, comparisonsRes] = await Promise.all([
          fetch("/api/dashboard/saved-colleges"),
          fetch("/api/dashboard/saved-comparisons"),
        ]);

        if (collegesRes.ok) {
          const data = await collegesRes.json();
          setSavedColleges(data.savedColleges);
        }
        if (comparisonsRes.ok) {
          const data = await comparisonsRes.json();
          setSavedComparisons(data.savedComparisons);
        }
      } catch (err) {
        console.error("Failed to load dashboard statistics:", err);
      } finally {
        setDataLoading(false);
      }
    }
    loadDashboardData();
  }, [user]);

  // Remove saved college
  const handleRemoveCollege = async (collegeId: number) => {
    try {
      const res = await fetch("/api/dashboard/saved-colleges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collegeId }),
      });

      if (res.ok) {
        setSavedColleges((prev) => prev.filter((item) => item.collegeId !== collegeId));
      }
    } catch (err) {
      console.error("Failed to remove saved college:", err);
    }
  };

  // Delete saved comparison
  const handleDeleteComparison = async (id: number) => {
    try {
      const res = await fetch(`/api/dashboard/saved-comparisons?id=${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setSavedComparisons((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete saved comparison:", err);
    }
  };

  // Load comparison and redirect
  const handleLoadComparison = (comparison: any) => {
    clearCompare();
    
    // Add each college to compare queue
    let limitReached = false;
    comparison.colleges.forEach((c: any) => {
      const item: CompareCollege = {
        id: c.id,
        name: c.name,
        slug: c.slug,
        logoUrl: c.logoUrl,
        fees: c.fees,
        rating: c.rating,
        location: `${c.city}, ${c.state}`,
        placementMedian: c.placementMedian || 0,
        placementHighest: 0,
        state: c.state,
        city: c.city
      };
      const added = addToCompare(item);
      if (!added) limitReached = true;
    });

    if (limitReached) {
      console.warn("Some colleges could not be loaded due to compare limit");
    }

    router.push("/compare");
  };

  const formatFees = (fee: number) => {
    if (fee >= 100000) {
      return `₹${(fee / 100000).toFixed(2)} Lakhs`;
    }
    return `₹${fee.toLocaleString()}`;
  };

  if (authLoading || (!user && authLoading)) {
    return (
      <div className="flex flex-col items-center justify-center py-32 flex-grow bg-slate-50 dark:bg-slate-950">
        <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
        <p className="mt-4 text-sm text-slate-500">Checking auth session...</p>
      </div>
    );
  }

  if (!user) {
    return null; // Redirect logic will run
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-grow space-y-8 bg-slate-50 dark:bg-slate-950">
      {/* Profile Header */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-xl shadow-slate-100/40 dark:shadow-none flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          <div className="rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 p-4 text-white shadow-lg">
            <UserIcon className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{user.name}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{user.email}</p>
          </div>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-2 gap-4 divide-x divide-slate-100 dark:divide-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-100 dark:border-slate-850">
          <div className="px-4 text-center">
            <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">
              {savedColleges.length}
            </span>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mt-1">Shortlisted</p>
          </div>
          <div className="px-4 text-center">
            <span className="text-xl font-black text-slate-800 dark:text-white">
              {savedComparisons.length}
            </span>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mt-1">Comparisons</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Shortlisted Colleges */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Heart className="h-5 w-5 text-rose-500 fill-current" />
            <span>Shortlisted Universities</span>
          </h2>

          {dataLoading ? (
            <div className="flex flex-col items-center justify-center py-10 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800">
              <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
            </div>
          ) : savedColleges.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-8 dark:border-slate-800 dark:bg-slate-900 text-center border-dashed">
              <Heart className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">No shortlisted colleges yet</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Save your dream campuses to keep track of fees, placements, and ratings.
              </p>
              <Link 
                href="/colleges" 
                className="inline-flex items-center text-xs font-bold text-indigo-600 dark:text-indigo-400 mt-4 hover:underline"
              >
                <span>Find Colleges Now &rarr;</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {savedColleges.map((item) => (
                <div 
                  key={item.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-sm flex items-center justify-between gap-4"
                >
                  <div className="flex items-center space-x-3 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={item.college.logoUrl} 
                      alt={item.college.name} 
                      className="h-10 w-10 rounded-xl object-cover bg-white ring-1 ring-slate-100 flex-shrink-0"
                    />
                    <div className="overflow-hidden">
                      <Link 
                        href={`/colleges/${item.college.slug}`}
                        className="text-xs font-bold text-slate-900 dark:text-white truncate block hover:text-indigo-600"
                      >
                        {item.college.name}
                      </Link>
                      <div className="flex items-center space-x-2 text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                        <span className="flex items-center space-x-0.5">
                          <MapPin className="h-3 w-3" />
                          <span>{item.college.city}</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center space-x-0.5 text-amber-500 font-bold">
                          <span>{item.college.rating}</span>
                          <Star className="h-3 w-3 fill-current" />
                        </span>
                        <span>•</span>
                        <span>Fee: {formatFees(item.college.fees)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Link
                      href={`/colleges/${item.college.slug}`}
                      className="rounded-xl bg-slate-50 hover:bg-slate-150 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => handleRemoveCollege(item.collegeId)}
                      className="rounded-xl bg-rose-50 hover:bg-rose-100 p-2 text-rose-600 dark:bg-rose-950/20 dark:hover:bg-rose-950/50 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Saved Comparisons */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <GitCompare className="h-5 w-5 text-indigo-600" />
            <span>Saved Comparison Matrices</span>
          </h2>

          {dataLoading ? (
            <div className="flex flex-col items-center justify-center py-10 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800">
              <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
            </div>
          ) : savedComparisons.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-8 dark:border-slate-800 dark:bg-slate-900 text-center border-dashed">
              <GitCompare className="h-10 w-10 text-slate-300 mx-auto mb-3 animate-pulse" />
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">No saved comparisons yet</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Pin 2-3 campuses side-by-side on our compare page and save them here.
              </p>
              <Link 
                href="/compare" 
                className="inline-flex items-center text-xs font-bold text-indigo-600 dark:text-indigo-400 mt-4 hover:underline"
              >
                <span>Go to Compare Page &rarr;</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {savedComparisons.map((comp) => (
                <div 
                  key={comp.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white">{comp.name}</h3>
                      <p className="text-[9px] text-slate-400 flex items-center space-x-1 mt-0.5">
                        <Calendar className="h-3 w-3" />
                        <span>Saved on {new Date(comp.createdAt).toLocaleDateString()}</span>
                      </p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleLoadComparison(comp)}
                        className="flex items-center justify-center space-x-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 px-3 py-1.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100/50 transition-colors cursor-pointer"
                      >
                        <GitCompare className="h-3.5 w-3.5" />
                        <span>Load Matrix</span>
                      </button>
                      <button
                        onClick={() => handleDeleteComparison(comp.id)}
                        className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Compared colleges logo row */}
                  <div className="flex items-center -space-x-2.5 overflow-hidden pt-1.5 border-t border-slate-100 dark:border-slate-800">
                    {comp.colleges.map((c: any) => (
                      <div 
                        key={c.id}
                        className="relative group cursor-pointer"
                        title={c.name}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={c.logoUrl}
                          alt={c.name}
                          className="h-7 w-7 rounded-full object-cover border-2 border-white dark:border-slate-900 bg-white"
                        />
                      </div>
                    ))}
                    <span className="text-[10px] text-slate-400 font-semibold pl-4">
                      {comp.colleges.map((c: any) => c.name.split(" ")[0]).join(" vs ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
