"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCompare, CompareCollege } from "@/context/CompareContext";
import confetti from "canvas-confetti";
import { 
  TrendingUp, 
  Search, 
  MapPin, 
  Star, 
  IndianRupee, 
  Award, 
  ChevronRight, 
  Loader2, 
  AlertCircle,
  CheckCircle,
  GitCompare
} from "lucide-react";

export default function PredictorPage() {
  const { addToCompare, isComparing, removeFromCompare } = useCompare();

  // Form states
  const [exam, setExam] = useState("JEE Main");
  const [rank, setRank] = useState("");
  const [category, setCategory] = useState("General");
  const [loading, setLoading] = useState(false);

  // Result states
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResults([]);

    if (!rank || parseInt(rank) <= 0) {
      setError("Please enter a valid rank or score");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exam,
          rank: parseInt(rank),
          category,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Prediction failed");
        setLoading(false);
        return;
      }

      setResults(data.matches);
      setHasSearched(true);

      // Trigger Confetti if we have safe matches
      const hasSafeMatch = data.matches.some((m: any) => m.status === "Safe");
      if (hasSafeMatch) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const formatFees = (fee: number) => {
    if (fee >= 100000) {
      return `₹${(fee / 100000).toFixed(2)} Lakhs`;
    }
    return `₹${fee.toLocaleString()}`;
  };

  const getProbabilityBadge = (status: "Safe" | "Moderate" | "Reach") => {
    if (status === "Safe") {
      return (
        <span className="inline-flex items-center rounded-md bg-emerald-50 dark:bg-emerald-950/30 px-2 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-600/15">
          High Probability (Safe)
        </span>
      );
    } else if (status === "Moderate") {
      return (
        <span className="inline-flex items-center rounded-md bg-amber-50 dark:bg-amber-955/20 px-2 py-1 text-xs font-bold text-amber-700 dark:text-amber-400 ring-1 ring-amber-550/15">
          Moderate Probability
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-955/20 px-2 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-400 ring-1 ring-indigo-500/15">
          Dream / Reach Match
        </span>
      );
    }
  };

  const handleCompareClick = (college: any) => {
    const compareItem: CompareCollege = {
      id: college.id,
      name: college.name,
      slug: college.slug,
      logoUrl: college.logoUrl,
      fees: college.fees,
      rating: college.rating,
      location: college.location,
      placementMedian: college.placementMedian,
      placementHighest: 0, // Mocked or optional
      state: "", // Mocked or optional
      city: "" // Mocked or optional
    };

    if (isComparing(college.id)) {
      removeFromCompare(college.id);
    } else {
      const added = addToCompare(compareItem);
      if (!added) {
        alert("You can only compare up to 3 colleges at a time!");
      }
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-grow space-y-8 bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
          <TrendingUp className="h-8 w-8 text-indigo-600" />
          <span>Admission Match Predictor</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Predict your selection probability for B.Tech, MBA, and MBBS degrees based on prior selection trends.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form Card */}
        <div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-xl shadow-slate-100/40 dark:shadow-none sticky top-24">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Enter Selection Scores</h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center space-x-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-600 dark:text-rose-450">
                  <AlertCircle className="h-4.5 w-4.5" />
                  <span className="font-semibold">{error}</span>
                </div>
              )}

              {/* Select Exam */}
              <div>
                <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-1.5">
                  Target Entrance Exam
                </label>
                <select
                  value={exam}
                  onChange={(e) => setExam(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-955 dark:text-white"
                >
                  <option value="JEE Main">JEE Main (Engineering)</option>
                  <option value="BITSAT">BITSAT Score (BITS Pilani)</option>
                  <option value="CAT">CAT Percentile (Management)</option>
                  <option value="NEET">NEET UG (Medical)</option>
                </select>
              </div>

              {/* Enter Rank / Score */}
              <div>
                <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-1.5">
                  {exam === "CAT" ? "CAT Percentile Score" : exam === "BITSAT" ? "BITSAT Score" : "Entrance Category Rank"}
                </label>
                <input
                  type="number"
                  required
                  value={rank}
                  onChange={(e) => setRank(e.target.value)}
                  placeholder={exam === "CAT" ? "e.g. 99.5" : exam === "BITSAT" ? "e.g. 330" : "e.g. 1500"}
                  className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs placeholder-slate-400 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                />
                <span className="text-[9px] text-slate-400 block mt-1 leading-relaxed">
                  {exam === "CAT" 
                    ? "Percentile scale: 1 to 100" 
                    : exam === "BITSAT" 
                      ? "Score scale: 1 to 450" 
                      : "General category or reserved quota rank"}
                </span>
              </div>

              {/* Select Category */}
              <div>
                <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-1.5">
                  Admission Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                >
                  <option value="General">General</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                </select>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center space-x-1.5 rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white shadow-md hover:bg-indigo-500 focus:outline-none disabled:opacity-50 transition-colors cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Predicting Matches...</span>
                  </>
                ) : (
                  <span>Run Prediction</span>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Prediction Results List */}
        <div className="lg:col-span-2 space-y-6">
          {!hasSearched && !loading && (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8">
              <TrendingUp className="h-16 w-16 text-slate-300 dark:text-slate-700 mb-4 animate-bounce" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Ready for evaluation</h3>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                Enter your exam, rank, and category in the score evaluation form, and submit to see recommended university branches.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl">
              <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
              <p className="mt-4 text-sm text-slate-500">Cross-referencing historic closing ranks...</p>
            </div>
          )}

          {hasSearched && !loading && results.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8">
              <AlertCircle className="h-16 w-16 text-slate-300 dark:text-slate-700 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">No matches found</h3>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                Your score does not meet the cutoffs for our indexed campuses. Try entering a higher score or check other categories.
              </p>
            </div>
          )}

          {hasSearched && !loading && results.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-300 uppercase tracking-wider">
                  Matches Found ({results.length})
                </h3>
              </div>

              <div className="space-y-4">
                {results.map((match, idx) => {
                  const comparing = isComparing(match.college.id);
                  return (
                    <div 
                      key={idx}
                      className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                    >
                      {/* College Details */}
                      <div className="flex items-start space-x-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                          src={match.college.logoUrl} 
                          alt={match.college.name} 
                          className="h-12 w-12 rounded-xl object-cover ring-1 ring-slate-100 flex-shrink-0 bg-white"
                        />
                        <div>
                          <Link 
                            href={`/colleges/${match.college.slug}`}
                            className="text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400"
                          >
                            {match.college.name}
                          </Link>
                          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                            {match.courseName}
                          </p>
                          <div className="flex items-center space-x-3 text-[10px] text-slate-400 mt-2">
                            <span className="flex items-center space-x-1">
                              <MapPin className="h-3.5 w-3.5" />
                              <span>{match.college.location}</span>
                            </span>
                            <span>•</span>
                            <span className="flex items-center space-x-1">
                              <IndianRupee className="h-3.5 w-3.5" />
                              <span>Avg Fee: {formatFees(match.college.fees)} / Yr</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Prediction Status & Actions */}
                      <div className="w-full md:w-auto flex flex-col sm:flex-row items-start sm:items-center gap-4 md:text-right">
                        {/* Status Probability */}
                        <div className="space-y-1 w-full sm:w-auto">
                          <div>{getProbabilityBadge(match.status)}</div>
                          <div className="flex items-center gap-2 mt-1 justify-start sm:justify-end">
                            <div className="w-20 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                              <div 
                                className={`h-1.5 rounded-full ${
                                  match.status === "Safe" 
                                    ? "bg-emerald-500" 
                                    : match.status === "Moderate" 
                                      ? "bg-amber-500" 
                                      : "bg-indigo-500"
                                }`}
                                style={{ width: `${match.chancePercent}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">{match.chancePercent}% chance</span>
                          </div>
                          
                          <p className="text-[9px] text-slate-400">
                            Cutoff Rank range: {match.openingRank} - {match.closingRank}
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex sm:flex-col gap-2 w-full sm:w-auto">
                          <button
                            onClick={() => handleCompareClick(match.college)}
                            className={`flex items-center justify-center space-x-1 rounded-xl border py-1.5 px-3 text-[10px] font-bold transition-all cursor-pointer ${
                              comparing
                                ? "bg-slate-100 dark:bg-slate-800 border-indigo-500 text-indigo-600 dark:text-indigo-400"
                                : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            <GitCompare className="h-3 w-3" />
                            <span>{comparing ? "Comparing" : "Compare"}</span>
                          </button>
                          
                          <Link
                            href={`/colleges/${match.college.slug}`}
                            className="flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-[10px] font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-center"
                          >
                            Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
