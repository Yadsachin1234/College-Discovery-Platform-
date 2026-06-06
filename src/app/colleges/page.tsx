"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useCompare, CompareCollege } from "@/context/CompareContext";
import { useAuth } from "@/context/AuthContext";
import { 
  Search, 
  MapPin, 
  IndianRupee, 
  Star, 
  GitCompare, 
  Heart, 
  SlidersHorizontal, 
  ChevronLeft, 
  ChevronRight, 
  Loader2,
  TrendingUp,
  GraduationCap
} from "lucide-react";

function CollegesListContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addToCompare, isComparing, removeFromCompare } = useCompare();
  const { user } = useAuth();

  // Local filter states (initialized from searchParams if present)
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [stream, setStream] = useState(searchParams.get("stream") || "");
  const [state, setState] = useState(searchParams.get("state") || "");
  const [minRating, setMinRating] = useState(searchParams.get("minRating") || "0");
  const [maxFees, setMaxFees] = useState(searchParams.get("maxFees") || "2500000");
  const [sortBy, setSortBy] = useState(searchParams.get("sortBy") || "rating_desc");
  const [page, setPage] = useState(parseInt(searchParams.get("page") || "1"));

  // API response states
  const [colleges, setColleges] = useState<any[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [pagination, setPagination] = useState<any>({ page: 1, totalPages: 1, totalCount: 0 });
  const [loading, setLoading] = useState(true);
  const [savedColleges, setSavedColleges] = useState<number[]>([]);

  // Synchronize router parameters with API requests
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const query = new URLSearchParams();
        if (search) query.set("search", search);
        if (stream) query.set("stream", stream);
        if (state) query.set("state", state);
        if (minRating && minRating !== "0") query.set("minRating", minRating);
        if (maxFees) query.set("maxFees", maxFees);
        if (sortBy) query.set("sortBy", sortBy);
        query.set("page", page.toString());
        query.set("limit", "6");

        const res = await fetch(`/api/colleges?${query.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setColleges(data.colleges);
          setStates(data.states);
          setPagination(data.pagination);
        }
      } catch (err) {
        console.error("Failed to load colleges:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [search, stream, state, minRating, maxFees, sortBy, page]);

  // Check saved colleges list if user is logged in
  useEffect(() => {
    if (user) {
      async function loadSaved() {
        try {
          const res = await fetch("/api/dashboard/saved-colleges");
          if (res.ok) {
            const data = await res.json();
            setSavedColleges(data.savedColleges.map((s: any) => s.collegeId));
          }
        } catch (err) {
          console.error("Failed to load saved colleges:", err);
        }
      }
      loadSaved();
    } else {
      setSavedColleges([]);
    }
  }, [user]);

  // Handle URL syncing
  const updateUrl = (newFilters: any) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.keys(newFilters).forEach((key) => {
      if (newFilters[key] === null || newFilters[key] === "") {
        params.delete(key);
      } else {
        params.set(key, newFilters[key]);
      }
    });
    router.push(`/colleges?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    updateUrl({ search, page: 1 });
  };

  const handleFilterChange = (key: string, value: string) => {
    setPage(1);
    if (key === "stream") setStream(value);
    if (key === "state") setState(value);
    if (key === "minRating") setMinRating(value);
    if (key === "maxFees") setMaxFees(value);
    if (key === "sortBy") setSortBy(value);
    updateUrl({ [key]: value, page: 1 });
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    updateUrl({ page: newPage });
  };

  // Toggle Save College (authenticated)
  const toggleSave = async (collegeId: number) => {
    if (!user) {
      router.push("/login");
      return;
    }

    try {
      const res = await fetch("/api/dashboard/saved-colleges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collegeId }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.saved) {
          setSavedColleges((prev) => [...prev, collegeId]);
        } else {
          setSavedColleges((prev) => prev.filter((id) => id !== collegeId));
        }
      }
    } catch (err) {
      console.error("Failed to toggle save state:", err);
    }
  };

  const formatFees = (fee: number) => {
    if (fee >= 100000) {
      return `₹${(fee / 100000).toFixed(2)} Lakhs`;
    }
    return `₹${fee.toLocaleString()}`;
  };

  const handleCompareClick = (college: any) => {
    const compareItem: CompareCollege = {
      id: college.id,
      name: college.name,
      slug: college.slug,
      logoUrl: college.logoUrl,
      fees: college.fees,
      rating: college.rating,
      location: `${college.city}, ${college.state}`,
      placementMedian: college.placementMedian,
      placementHighest: college.placementHighest,
      state: college.state,
      city: college.city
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-grow flex flex-col md:flex-row gap-8">
      {/* Sidebar Filters */}
      <aside className="w-full md:w-64 flex-shrink-0">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sticky top-24">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
              <span>Filters</span>
            </h2>
            <button 
              onClick={() => {
                setSearch("");
                setStream("");
                setState("");
                setMinRating("0");
                setMaxFees("2500000");
                setPage(1);
                router.push("/colleges");
              }}
              className="text-xs text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 font-semibold"
            >
              Clear All
            </button>
          </div>

          <div className="mt-5 space-y-6">
            {/* Stream Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Stream / Discipline
              </label>
              <select
                value={stream}
                onChange={(e) => handleFilterChange("stream", e.target.value)}
                className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              >
                <option value="">All Streams</option>
                <option value="Engineering">Engineering</option>
                <option value="Management">Management</option>
                <option value="Medical">Medical</option>
              </select>
            </div>

            {/* State Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Location (State)
              </label>
              <select
                value={state}
                onChange={(e) => handleFilterChange("state", e.target.value)}
                className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
              >
                <option value="">All States</option>
                {states.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            {/* Fees Range Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Max Annual Fee
                </label>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  {formatFees(parseFloat(maxFees))}
                </span>
              </div>
              <input
                type="range"
                min="5000"
                max="2500000"
                step="50000"
                value={maxFees}
                onChange={(e) => setMaxFees(e.target.value)}
                onMouseUp={() => handleFilterChange("maxFees", maxFees)}
                onTouchEnd={() => handleFilterChange("maxFees", maxFees)}
                className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[9px] text-slate-400 mt-1.5">
                <span>₹5k</span>
                <span>₹25L</span>
              </div>
            </div>

            {/* Min Rating Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Minimum Rating
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {["0", "4.0", "4.5", "4.8"].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => handleFilterChange("minRating", rate)}
                    className={`rounded-xl py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                      minRating === rate
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                        : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    {rate === "0" ? "All" : `${rate}★`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Listing Area */}
      <section className="flex-grow space-y-6">
        {/* Search & Sort Header */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4">
          {/* Inline Search */}
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by college name, city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 py-2 pl-9 pr-3 rounded-xl text-xs placeholder-slate-400 outline-none focus:border-indigo-500"
            />
            {search && (
              <button 
                type="button" 
                onClick={() => { setSearch(""); updateUrl({ search: "", page: 1 }); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </form>

          {/* Sort By Dropdown */}
          <div className="flex items-center space-x-2.5 w-full sm:w-auto justify-end">
            <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => handleFilterChange("sortBy", e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
            >
              <option value="rating_desc">Highest Rating</option>
              <option value="fees_asc">Fees: Low to High</option>
              <option value="fees_desc">Fees: High to Low</option>
              <option value="placement_desc">Highest Median Package</option>
            </select>
          </div>
        </div>

        {/* Dynamic List Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800">
            <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
            <p className="mt-4 text-sm text-slate-500">Finding best colleges...</p>
          </div>
        ) : colleges.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-8">
            <GraduationCap className="h-16 w-16 text-slate-300 dark:text-slate-700 mb-4" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No colleges match your filters</h3>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              Try updating your search phrase, extending the fee limits, or resetting your filter criteria.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setStream("");
                setState("");
                setMinRating("0");
                setMaxFees("2500000");
                setPage(1);
                router.push("/colleges");
              }}
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Colleges Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {colleges.map((college) => {
                const comparing = isComparing(college.id);
                const saved = savedColleges.includes(college.id);
                return (
                  <div 
                    key={college.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm hover:shadow-lg dark:hover:shadow-none transition-all duration-300"
                  >
                    {/* Image Banner */}
                    <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={college.bannerUrl} 
                        alt={college.name} 
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent" />
                      
                      {/* Top Badges */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                        <span className="rounded-lg bg-indigo-600 px-2 py-1 text-[10px] font-bold text-white uppercase tracking-wider">
                          {college.fees > 400000 ? "Premium" : college.fees < 10000 ? "Subsidized" : "Popular"}
                        </span>
                        <button
                          onClick={() => toggleSave(college.id)}
                          className={`rounded-lg p-1.5 shadow-md transition-colors backdrop-blur-md cursor-pointer ${
                            saved 
                              ? "bg-rose-500 text-white" 
                              : "bg-white/90 text-slate-600 hover:text-rose-600 hover:bg-white dark:bg-slate-900/90 dark:text-slate-300"
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
                        </button>
                      </div>

                      {/* Header in banner overlay */}
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <p className="text-[10px] text-indigo-300 font-semibold uppercase tracking-wider">
                          {college.city}, {college.state}
                        </p>
                        <h4 className="text-sm font-bold truncate mt-0.5">{college.name}</h4>
                      </div>
                    </div>

                    {/* Stats & Content */}
                    <div className="p-5 flex-grow space-y-4">
                      <div className="grid grid-cols-3 gap-2 text-center border-b border-slate-100 dark:border-slate-800 pb-4">
                        <div>
                          <p className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">Annual Fee</p>
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                            {formatFees(college.fees)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">Rating</p>
                          <p className="text-xs font-bold text-amber-500 mt-0.5 flex items-center justify-center space-x-0.5">
                            <span>{college.rating}</span>
                            <Star className="h-3 w-3 fill-current" />
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">Median Package</p>
                          <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                            {college.placementMedian} LPA
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 dark:text-slate-400">Placement Rate:</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{college.placementRate}%</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 dark:text-slate-400">Highest Package:</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{college.placementHighest} LPA</span>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="px-5 pb-5 pt-1 grid grid-cols-2 gap-3 mt-auto">
                      <button
                        onClick={() => handleCompareClick(college)}
                        className={`flex items-center justify-center space-x-1 rounded-xl border py-2 text-xs font-bold transition-all cursor-pointer ${
                          comparing
                            ? "bg-slate-100 dark:bg-slate-800 border-indigo-500 text-indigo-600 dark:text-indigo-400"
                            : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <GitCompare className="h-3.5 w-3.5" />
                        <span>{comparing ? "Comparing" : "Compare"}</span>
                      </button>
                      <Link
                        href={`/colleges/${college.slug}`}
                        className="flex items-center justify-center rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white shadow-md hover:bg-indigo-500 transition-colors text-center"
                      >
                        <span>View Details</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Showing page <span className="font-bold text-slate-800 dark:text-slate-200">{pagination.page}</span> of <span className="font-bold text-slate-800 dark:text-slate-200">{pagination.totalPages}</span> ({pagination.totalCount} colleges)
                </p>
                <div className="flex space-x-2">
                  <button
                    disabled={page === 1}
                    onClick={() => handlePageChange(page - 1)}
                    className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 text-slate-600 dark:text-slate-400 disabled:opacity-50 hover:bg-slate-50 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    disabled={page === pagination.totalPages}
                    onClick={() => handlePageChange(page + 1)}
                    className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 text-slate-600 dark:text-slate-400 disabled:opacity-50 hover:bg-slate-50 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default function CollegesListPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center py-20 bg-slate-50 dark:bg-slate-950 flex-grow">
        <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
        <p className="mt-4 text-sm text-slate-500">Loading listings page...</p>
      </div>
    }>
      <CollegesListContent />
    </Suspense>
  );
}
