"use client";

import React, { useState, useEffect, startTransition } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useCompare, CompareCollege } from "@/context/CompareContext";
import { 
  MapPin, 
  IndianRupee, 
  Star, 
  Briefcase, 
  GraduationCap, 
  Calendar, 
  Users, 
  Clock, 
  MessageSquare,
  ChevronRight,
  Loader2,
  Heart,
  GitCompare,
  PlusCircle,
  AlertCircle,
  TrendingUp,
  CheckCircle
} from "lucide-react";

export default function CollegeDetailPage() {
  const { slug } = useParams() as { slug: string };
  const router = useRouter();
  const { user } = useAuth();
  const { addToCompare, isComparing, removeFromCompare } = useCompare();

  // State
  const [college, setCollege] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("overview");

  // Save college list state
  const [isSaved, setIsSaved] = useState(false);

  // Review Form state
  const [reviewRating, setReviewRating] = useState("5");
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewContent, setReviewContent] = useState("");
  const [reviewSubmitLoading, setReviewSubmitLoading] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Load college details
  useEffect(() => {
    async function loadCollege() {
      setLoading(true);
      try {
        const res = await fetch(`/api/colleges/${slug}`);
        if (!res.ok) {
          if (res.status === 404) {
            setError("College not found");
          } else {
            setError("Failed to fetch college details");
          }
          return;
        }
        const data = await res.json();
        setCollege(data.college);
      } catch (err) {
        setError("An error occurred while loading college data.");
      } finally {
        setLoading(false);
      }
    }
    if (slug) {
      loadCollege();
    }
  }, [slug]);

  // Check saved state
  useEffect(() => {
    if (user && college) {
      async function checkSaved() {
        try {
          const res = await fetch("/api/dashboard/saved-colleges");
          if (res.ok) {
            const data = await res.json();
            const savedIds = data.savedColleges.map((s: any) => s.collegeId);
            setIsSaved(savedIds.includes(college.id));
          }
        } catch (err) {
          console.error("Failed to load saved state:", err);
        }
      }
      checkSaved();
    }
  }, [user, college]);

  // Toggle Save college
  const handleToggleSave = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    try {
      const res = await fetch("/api/dashboard/saved-colleges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collegeId: college.id }),
      });

      if (res.ok) {
        const data = await res.json();
        setIsSaved(data.saved);
      }
    } catch (err) {
      console.error("Failed to toggle save state:", err);
    }
  };

  const handleCompareClick = () => {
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

  // Submit Review Handler
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSuccess(false);

    if (!reviewTitle.trim() || !reviewContent.trim()) {
      setReviewError("Please fill in all review fields.");
      return;
    }

    setReviewSubmitLoading(true);
    try {
      const res = await fetch(`/api/colleges/${slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: parseFloat(reviewRating),
          title: reviewTitle,
          content: reviewContent,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error || "Failed to submit review");
        setReviewSubmitLoading(false);
        return;
      }

      setReviewSuccess(true);
      setReviewTitle("");
      setReviewContent("");
      
      // Update local college state to include new review
      setCollege((prev: any) => ({
        ...prev,
        rating: data.review.college?.rating || prev.rating, // updated rating
        reviews: [data.review, ...prev.reviews],
      }));
    } catch (err) {
      setReviewError("An unexpected error occurred. Please try again.");
    } finally {
      setReviewSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 flex-grow bg-slate-50 dark:bg-slate-950">
        <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
        <p className="mt-4 text-sm text-slate-500">Loading university dashboard...</p>
      </div>
    );
  }

  if (error || !college) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center flex-grow bg-slate-50 dark:bg-slate-950">
        <AlertCircle className="h-16 w-16 text-rose-500 mx-auto mb-4" />
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{error || "Something went wrong"}</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">The page you are looking for does not exist or has been moved.</p>
        <Link
          href="/colleges"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors shadow-md"
        >
          Back to Listings
        </Link>
      </div>
    );
  }

  const formatCurrency = (val: number) => {
    if (val >= 100000) {
      return `₹${(val / 100000).toFixed(2)} Lakhs`;
    }
    return `₹${val.toLocaleString()}`;
  };

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "courses", label: "Courses & Fees" },
    { id: "placements", label: "Placements" },
    { id: "reviews", label: `Reviews (${college.reviews.length})` },
  ];

  return (
    <div className="flex-grow bg-slate-50 dark:bg-slate-950 pb-20">
      {/* Breadcrumb */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200/50 dark:border-slate-800/80 py-3">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/colleges" className="hover:text-indigo-600 transition-colors">Colleges</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-800 dark:text-slate-200 font-semibold truncate max-w-xs">{college.name}</span>
          </div>
        </div>
      </div>

      {/* Hero Header Section */}
      <section className="relative bg-slate-900 text-white overflow-hidden">
        {/* Banner Image */}
        <div className="absolute inset-0 h-full w-full opacity-30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={college.bannerUrl} 
            alt={college.name} 
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 relative z-10">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-6 md:gap-8">
            {/* Logo */}
            <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-2xl bg-white p-2.5 shadow-xl ring-1 ring-slate-100 flex-shrink-0 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={college.logoUrl} 
                alt={`${college.name} Logo`} 
                className="max-h-full max-w-full object-contain"
              />
            </div>

            {/* Info details */}
            <div className="text-center md:text-left flex-grow">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
                {college.name}
              </h1>
              
              <div className="mt-4 flex flex-wrap justify-center md:justify-start items-center gap-4 text-xs text-slate-300">
                <span className="flex items-center space-x-1">
                  <MapPin className="h-4 w-4 text-indigo-400" />
                  <span>{college.location}</span>
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                <span className="flex items-center space-x-1.5 bg-amber-500/20 text-amber-400 font-semibold px-2 py-0.5 rounded-lg">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span>{college.rating} Rating</span>
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                <span className="flex items-center space-x-1">
                  <IndianRupee className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Avg Fees: {formatCurrency(college.fees)} / Year</span>
                </span>
              </div>
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <button
                onClick={handleCompareClick}
                className={`flex items-center space-x-1.5 rounded-xl border py-2.5 px-4 text-xs font-bold transition-all shadow-md cursor-pointer ${
                  isComparing(college.id)
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : "bg-white/10 hover:bg-white/20 border-white/20 text-white"
                }`}
              >
                <GitCompare className="h-4 w-4" />
                <span>{isComparing(college.id) ? "Comparing" : "Compare"}</span>
              </button>

              <button
                onClick={handleToggleSave}
                className={`flex items-center space-x-1.5 rounded-xl border py-2.5 px-4 text-xs font-bold transition-all shadow-md cursor-pointer ${
                  isSaved
                    ? "bg-rose-600 border-rose-600 text-white"
                    : "bg-white/10 hover:bg-white/20 border-white/20 text-white"
                }`}
              >
                <Heart className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
                <span>{isSaved ? "Shortlisted" : "Shortlist"}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs Navigation */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 sticky top-16 z-30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => startTransition(() => setActiveTab(tab.id))}
                className={`border-b-2 py-4 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                    : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Panels */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-8">
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Description & Highlights */}
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">About the University</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">
                  {college.overview}
                </p>
              </div>

              {/* Statistics grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 text-center shadow-sm">
                  <Briefcase className="h-5 w-5 text-indigo-600 mx-auto mb-1.5" />
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Median Package</p>
                  <p className="text-lg font-black text-slate-800 dark:text-slate-200 mt-1">
                    {college.placementMedian} LPA
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 text-center shadow-sm">
                  <TrendingUp className="h-5 w-5 text-emerald-500 mx-auto mb-1.5" />
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Highest Package</p>
                  <p className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-1">
                    {college.placementHighest} LPA
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 text-center shadow-sm">
                  <Users className="h-5 w-5 text-violet-500 mx-auto mb-1.5" />
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Placement Rate</p>
                  <p className="text-lg font-black text-slate-800 dark:text-slate-200 mt-1">
                    {college.placementRate}%
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 text-center shadow-sm">
                  <GraduationCap className="h-5 w-5 text-amber-500 mx-auto mb-1.5" />
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Total Courses</p>
                  <p className="text-lg font-black text-slate-800 dark:text-slate-200 mt-1">
                    {college.courses.length} Options
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Admission Cutoffs Quick view */}
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Entrance Cutoffs</h3>
                <div className="space-y-4">
                  {college.cutoffs.length === 0 ? (
                    <p className="text-xs text-slate-500">No cutoff records available.</p>
                  ) : (
                    college.cutoffs.slice(0, 4).map((c: any) => (
                      <div 
                        key={c.id} 
                        className="rounded-xl border border-slate-100 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-950"
                      >
                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 dark:text-slate-400">
                          <span>{c.exam} - {c.category}</span>
                          <span className="text-indigo-600 dark:text-indigo-400">Year {c.year}</span>
                        </div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-250 truncate mt-1">
                          {c.courseName}
                        </p>
                        <div className="flex justify-between items-center text-[10px] text-slate-600 dark:text-slate-400 mt-2 border-t border-slate-100 dark:border-slate-800 pt-1.5">
                          <span>Opening: <strong className="text-slate-800 dark:text-white">{c.openingRank}</strong></span>
                          <span>Closing: <strong className="text-slate-800 dark:text-white">{c.closingRank}</strong></span>
                        </div>
                      </div>
                    ))
                  )}
                  
                  <button 
                    onClick={() => setActiveTab("placements")}
                    className="w-full text-center text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 mt-2 block"
                  >
                    View All Cutoffs & Admissions &rarr;
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Panel: Courses & Fees */}
        {activeTab === "courses" && (
          <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden dark:border-slate-800 dark:bg-slate-900 shadow-sm">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Programmes, Seats, and Fees</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    <th className="px-6 py-3">Course / Programme</th>
                    <th className="px-6 py-3">Duration</th>
                    <th className="px-6 py-3">Seat Capacity</th>
                    <th className="px-6 py-3 text-right">Annual Fees</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  {college.courses.map((course: any) => (
                    <tr 
                      key={course.id} 
                      className="text-xs text-slate-700 dark:text-slate-350 hover:bg-slate-50/50"
                    >
                      <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">{course.name}</td>
                      <td className="px-6 py-4">
                        <span className="flex items-center space-x-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          <span>{course.duration}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="flex items-center space-x-1">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          <span>{course.intake} Students</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-slate-900 dark:text-white">
                        {formatCurrency(course.fees)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab Panel: Placements & Cutoffs */}
        {activeTab === "placements" && (
          <div className="space-y-8">
            {/* Visual package dashboard */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-6">Placement Packages Comparison</h3>
              
              <div className="space-y-6">
                {/* Median Package Bar */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Median Annual Package</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{college.placementMedian} LPA</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3">
                    <div 
                      className="bg-indigo-600 h-3 rounded-full" 
                      style={{ width: `${Math.min(100, (college.placementMedian / 40) * 100)}%` }}
                    />
                  </div>
                  <p className="text-[9px] text-slate-400 mt-1">Scale normalized up to 40 LPA for comparison</p>
                </div>

                {/* Highest Package Bar */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Highest Annual Package</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{college.placementHighest} LPA</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3">
                    <div 
                      className="bg-emerald-500 h-3 rounded-full" 
                      style={{ width: `${Math.min(100, (college.placementHighest / 170) * 100)}%` }}
                    />
                  </div>
                  <p className="text-[9px] text-slate-400 mt-1">Scale normalized up to 170 LPA for comparison</p>
                </div>

                {/* Overall Stats grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
                  <div>
                    <span className="text-2xl font-extrabold text-slate-800 dark:text-white">{college.placementRate}%</span>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mt-1">Overall Placement Rate</p>
                  </div>
                  <div>
                    <span className="text-2xl font-extrabold text-slate-800 dark:text-white">Top 20% Avg</span>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mt-1">~ 2.5x Median Package</p>
                  </div>
                  <div>
                    <span className="text-2xl font-extrabold text-slate-800 dark:text-white">Marquee recruiters</span>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mt-1">Google, Microsoft, McKinsey</p>
                  </div>
                </div>
              </div>
            </div>

            {/* All Cutoffs Table */}
            <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden dark:border-slate-800 dark:bg-slate-900 shadow-sm">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Detailed Admission Cutoff Scores (2025)</h3>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      <th className="px-6 py-3">Exam Name</th>
                      <th className="px-6 py-3">Course / Discipline</th>
                      <th className="px-6 py-3">Category</th>
                      <th className="px-6 py-3 text-right">Opening Rank</th>
                      <th className="px-6 py-3 text-right">Closing Rank</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                    {college.cutoffs.map((cutoff: any) => (
                      <tr key={cutoff.id} className="text-xs text-slate-700 dark:text-slate-350 hover:bg-slate-50/50">
                        <td className="px-6 py-4 font-bold text-slate-900 dark:text-white uppercase">{cutoff.exam}</td>
                        <td className="px-6 py-4">{cutoff.courseName}</td>
                        <td className="px-6 py-4">
                          <span className="inline-block bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[10px] font-bold text-slate-600 dark:text-slate-300">
                            {cutoff.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-semibold">{cutoff.openingRank}</td>
                        <td className="px-6 py-4 text-right font-bold text-slate-950 dark:text-white">{cutoff.closingRank}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab Panel: Reviews */}
        {activeTab === "reviews" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Reviews List */}
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-6">Student Feedback</h3>
                
                <div className="space-y-6 divide-y divide-slate-100 dark:divide-slate-800">
                  {college.reviews.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4">No reviews have been written yet. Be the first to write a review!</p>
                  ) : (
                    college.reviews.map((review: any, index: number) => (
                      <div key={review.id} className={`pt-6 ${index === 0 ? "pt-0" : ""}`}>
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-xs font-bold text-slate-800 dark:text-white">{review.title}</h4>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              By <strong className="text-slate-600 dark:text-slate-300">{review.user.name}</strong> • {new Date(review.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center space-x-1 text-xs text-amber-500 font-bold bg-amber-50 dark:bg-amber-950/20 px-2.5 py-1 rounded-lg">
                            <span>{review.rating}</span>
                            <Star className="h-3.5 w-3.5 fill-current" />
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-450 mt-3 leading-relaxed whitespace-pre-line">
                          {review.content}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Write a Review Panel */}
            <div>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 shadow-sm sticky top-24">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                  <PlusCircle className="h-5 w-5 text-indigo-600" />
                  <span>Write a Review</span>
                </h3>

                {user ? (
                  <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                    {/* Status prompts */}
                    {reviewError && (
                      <div className="flex items-center space-x-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-600 dark:text-rose-450">
                        <AlertCircle className="h-4.5 w-4.5 flex-shrink-0" />
                        <span className="font-semibold">{reviewError}</span>
                      </div>
                    )}
                    {reviewSuccess && (
                      <div className="flex items-center space-x-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-3 text-xs text-emerald-600 dark:text-emerald-400">
                        <CheckCircle className="h-4.5 w-4.5 flex-shrink-0" />
                        <span className="font-semibold">Review submitted successfully!</span>
                      </div>
                    )}

                    {/* Rating selector */}
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-1">
                        Overall Rating
                      </label>
                      <select
                        value={reviewRating}
                        onChange={(e) => setReviewRating(e.target.value)}
                        className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                      >
                        <option value="5">5★ - Outstanding</option>
                        <option value="4">4★ - Good / Very Good</option>
                        <option value="3">3★ - Average</option>
                        <option value="2">2★ - Below Average</option>
                        <option value="1">1★ - Poor</option>
                      </select>
                    </div>

                    {/* Title */}
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider mb-1">
                        Review Title
                      </label>
                      <input
                        type="text"
                        required
                        value={reviewTitle}
                        onChange={(e) => setReviewTitle(e.target.value)}
                        placeholder="e.g. Great academics, average campus"
                        className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs placeholder-slate-400 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                      />
                    </div>

                    {/* Content */}
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-355 uppercase tracking-wider mb-1">
                        Review Content
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={reviewContent}
                        onChange={(e) => setReviewContent(e.target.value)}
                        placeholder="Share details about packages, academics, professors, workload, hostel environment, etc..."
                        className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs placeholder-slate-400 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white resize-none"
                      />
                    </div>

                    {/* Submit button */}
                    <button
                      type="submit"
                      disabled={reviewSubmitLoading}
                      className="w-full flex items-center justify-center space-x-1.5 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-md hover:bg-indigo-500 focus:outline-none disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {reviewSubmitLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <span>Submit Review</span>
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="mt-4 text-center rounded-xl bg-slate-50 dark:bg-slate-950 p-4 border border-dashed border-slate-200 dark:border-slate-800">
                    <MessageSquare className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 mb-4">You must be logged in to submit a verification review.</p>
                    <Link
                      href="/login"
                      className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 transition-colors"
                    >
                      Login Now
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
