"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCompare } from "@/context/CompareContext";
import { useAuth } from "@/context/AuthContext";
import { 
  GitCompare, 
  MapPin, 
  IndianRupee, 
  Star, 
  Briefcase, 
  Award, 
  Trash2,
  X,
  Sparkles,
  Save,
  CheckCircle,
  Loader2,
  AlertCircle
} from "lucide-react";

export default function ComparePage() {
  const { compareList, removeFromCompare, clearCompare } = useCompare();
  const { user } = useAuth();
  const router = useRouter();

  // Save states
  const [saveName, setSaveName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);

  // Formatting helpers
  const formatFees = (fee: number) => {
    if (fee >= 100000) {
      return `₹${(fee / 100000).toFixed(2)} Lakhs`;
    }
    return `₹${fee.toLocaleString()}`;
  };

  // Helper to determine the "best" in a list of numbers (lower is better for fees, higher for others)
  const getBestMetric = (key: keyof typeof compareList[0], option: "lower" | "higher") => {
    if (compareList.length < 2) return null;
    
    const values = compareList.map(item => item[key] as number);
    const bestValue = option === "lower" ? Math.min(...values) : Math.max(...values);
    
    return bestValue;
  };

  const bestFees = getBestMetric("fees", "lower");
  const bestMedianPlacement = getBestMetric("placementMedian", "higher");
  const bestHighestPlacement = getBestMetric("placementHighest", "higher");
  const bestRating = getBestMetric("rating", "higher");

  // Save Comparison Handler
  const handleSaveComparison = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveSuccess(false);

    if (!user) {
      router.push("/login");
      return;
    }

    if (!saveName.trim()) {
      setSaveError("Please enter a name for this comparison");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/dashboard/saved-comparisons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: saveName,
          collegeIds: compareList.map((c) => c.id),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || "Failed to save comparison");
        setIsSaving(false);
        return;
      }

      setSaveSuccess(true);
      setSaveName("");
      setTimeout(() => {
        setShowSaveModal(false);
        setSaveSuccess(false);
      }, 1500);
    } catch (err) {
      setSaveError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // Empty State View
  if (compareList.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center flex-grow flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950">
        <GitCompare className="h-20 w-20 text-slate-350 dark:text-slate-700 mb-6 animate-pulse" />
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Compare Colleges Side-by-Side</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-md">
          Your comparison bucket is currently empty. Navigate to the college listings, search colleges, and add up to 3 colleges to compare them instantly.
        </p>
        <Link
          href="/colleges"
          className="mt-8 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-indigo-500 transition-colors cursor-pointer"
        >
          Browse College Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-grow space-y-8 bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <GitCompare className="h-8 w-8 text-indigo-600" />
            <span>Compare Universities</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Analyzing {compareList.length} colleges side-by-side. Golden highlights indicate optimal metric performance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <button
              onClick={() => setShowSaveModal(true)}
              className="flex items-center space-x-1.5 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50 dark:bg-indigo-950/20 py-2.5 px-4 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100/50 transition-colors shadow-sm cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>Save Comparison</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="flex items-center space-x-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white py-2.5 px-4 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:bg-slate-900"
            >
              <Save className="h-4 w-4" />
              <span>Login to Save Compare</span>
            </Link>
          )}

          <button
            onClick={clearCompare}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white py-2.5 px-4 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:bg-slate-900/60 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear Bucket</span>
          </button>
        </div>
      </div>

      {/* Comparison Matrix Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-xl shadow-slate-100/40 dark:shadow-none">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <tbody>
            {/* Header row (Logo, title, remove CTA) */}
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="p-6 font-bold text-slate-950 dark:text-white bg-slate-50/50 dark:bg-slate-950/20 w-1/4">
                University Details
              </td>
              {compareList.map((college) => (
                <td key={college.id} className="p-6 relative">
                  <button
                    onClick={() => removeFromCompare(college.id)}
                    className="absolute top-4 right-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <div className="space-y-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={college.logoUrl} 
                      alt={college.name} 
                      className="h-16 w-16 rounded-xl object-cover bg-white ring-1 ring-slate-100"
                    />
                    <div>
                      <Link 
                        href={`/colleges/${college.slug}`}
                        className="text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 block"
                      >
                        {college.name}
                      </Link>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mt-1">
                        {college.location}
                      </span>
                    </div>
                  </div>
                </td>
              ))}
              {/* Fill remaining space if less than 3 colleges */}
              {compareList.length < 3 && (
                <td className="p-6 text-center border-l border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/20" colSpan={3 - compareList.length}>
                  <Link 
                    href="/colleges"
                    className="inline-flex items-center space-x-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <span>+ Add College to Compare</span>
                  </Link>
                </td>
              )}
            </tr>

            {/* City & State */}
            <tr className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/20">
              <td className="p-5 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-950/20">
                State Location
              </td>
              {compareList.map((college) => (
                <td key={college.id} className="p-5 text-xs text-slate-700 dark:text-slate-300">
                  <div className="flex items-center space-x-1.5">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <span>{college.state}</span>
                  </div>
                </td>
              ))}
              {compareList.length < 3 && <td colSpan={3 - compareList.length} />}
            </tr>

            {/* Fees */}
            <tr className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/20">
              <td className="p-5 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-950/20">
                Annual Academic Fees
              </td>
              {compareList.map((college) => {
                const isBest = bestFees !== null && college.fees === bestFees;
                return (
                  <td key={college.id} className="p-5">
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs font-bold ${isBest ? "text-emerald-600 dark:text-emerald-400" : "text-slate-800 dark:text-slate-200"}`}>
                        {formatFees(college.fees)} / Yr
                      </span>
                      {isBest && (
                        <span className="inline-flex items-center rounded-md bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-600/10">
                          Lowest Fee
                        </span>
                      )}
                    </div>
                  </td>
                );
              })}
              {compareList.length < 3 && <td colSpan={3 - compareList.length} />}
            </tr>

            {/* Ratings */}
            <tr className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/20">
              <td className="p-5 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-950/20">
                Student rating
              </td>
              {compareList.map((college) => {
                const isBest = bestRating !== null && college.rating === bestRating;
                return (
                  <td key={college.id} className="p-5">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-amber-500 flex items-center space-x-0.5">
                        <span>{college.rating}</span>
                        <Star className="h-3.5 w-3.5 fill-current" />
                      </span>
                      {isBest && (
                        <span className="inline-flex items-center rounded-md bg-amber-50 dark:bg-amber-955/20 px-2 py-0.5 text-[9px] font-bold text-amber-600 dark:text-amber-400 ring-1 ring-amber-500/10">
                          Highest Rated
                        </span>
                      )}
                    </div>
                  </td>
                );
              })}
              {compareList.length < 3 && <td colSpan={3 - compareList.length} />}
            </tr>

            {/* Placement Median Package */}
            <tr className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/20">
              <td className="p-5 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-950/20">
                Median Placement Package
              </td>
              {compareList.map((college) => {
                const isBest = bestMedianPlacement !== null && college.placementMedian === bestMedianPlacement;
                return (
                  <td key={college.id} className="p-5">
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs font-bold ${isBest ? "text-emerald-600 dark:text-emerald-400" : "text-slate-800 dark:text-slate-200"}`}>
                        {college.placementMedian} LPA
                      </span>
                      {isBest && (
                        <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/30 px-2 py-0.5 text-[9px] font-bold text-indigo-600 dark:text-indigo-400 ring-1 ring-indigo-500/10">
                          Best Median
                        </span>
                      )}
                    </div>
                  </td>
                );
              })}
              {compareList.length < 3 && <td colSpan={3 - compareList.length} />}
            </tr>

            {/* Placement Highest Package */}
            <tr className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/20">
              <td className="p-5 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-950/20">
                Highest Placement Package
              </td>
              {compareList.map((college) => {
                const isBest = bestHighestPlacement !== null && college.placementHighest === bestHighestPlacement;
                return (
                  <td key={college.id} className="p-5">
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs font-bold ${isBest ? "text-emerald-600 dark:text-emerald-400" : "text-slate-800 dark:text-slate-200"}`}>
                        {college.placementHighest} LPA
                      </span>
                      {isBest && (
                        <span className="inline-flex items-center rounded-md bg-emerald-50 dark:bg-emerald-955/20 px-2 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/10">
                          Highest Package
                        </span>
                      )}
                    </div>
                  </td>
                );
              })}
              {compareList.length < 3 && <td colSpan={3 - compareList.length} />}
            </tr>

            {/* Action CTAs */}
            <tr className="hover:bg-slate-50/20">
              <td className="p-5 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-950/20">
                Actions
              </td>
              {compareList.map((college) => (
                <td key={college.id} className="p-5">
                  <Link
                    href={`/colleges/${college.slug}`}
                    className="inline-flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-4 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors"
                  >
                    View University Details
                  </Link>
                </td>
              ))}
              {compareList.length < 3 && <td colSpan={3 - compareList.length} />}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Save Comparison Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-2xl relative">
            <button
              onClick={() => setShowSaveModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              <span>Save Comparison Matrix</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Give this comparison list a name so you can retrieve it later inside your dashboard.
            </p>

            <form onSubmit={handleSaveComparison} className="mt-4 space-y-4">
              {saveError && (
                <div className="flex items-center space-x-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-600 dark:text-rose-455">
                  <AlertCircle className="h-4.5 w-4.5" />
                  <span className="font-semibold">{saveError}</span>
                </div>
              )}
              {saveSuccess && (
                <div className="flex items-center space-x-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-3 text-xs text-emerald-600 dark:text-emerald-400">
                  <CheckCircle className="h-4.5 w-4.5" />
                  <span className="font-semibold">Comparison saved successfully!</span>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-1.5">
                  Comparison Group Name
                </label>
                <input
                  type="text"
                  required
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  placeholder="e.g. My Engineering Targets"
                  className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full flex items-center justify-center space-x-1.5 rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white shadow-md hover:bg-indigo-500 focus:outline-none disabled:opacity-50 transition-colors cursor-pointer"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving to Dashboard...</span>
                  </>
                ) : (
                  <span>Save Comparison</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
