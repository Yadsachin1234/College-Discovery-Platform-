"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  GraduationCap, 
  Search, 
  GitCompare, 
  TrendingUp, 
  Award, 
  BookOpen, 
  Users, 
  Briefcase, 
  Star,
  CheckCircle,
  MessageSquare
} from "lucide-react";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/colleges?search=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push("/colleges");
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32 bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-950 text-white">
        {/* Glow Effects */}
        <div className="absolute top-0 left-1/4 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute bottom-10 right-1/4 h-80 w-80 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <span className="inline-flex items-center space-x-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-400 ring-1 ring-indigo-500/20 mb-6">
            <Award className="h-3.5 w-3.5" />
            <span>Discover India's Top Universities</span>
          </span>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-indigo-200 bg-clip-text text-transparent">
            Your Gateway to the <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-300">
              Perfect College
            </span>
          </h1>

          <p className="mt-6 mx-auto max-w-2xl text-base sm:text-lg text-slate-300">
            Compare top universities in India, predict your selection chances based on exam cutoffs, read verified reviews, and shortlist the best-fit colleges.
          </p>

          {/* Search Form */}
          <form 
            onSubmit={handleSearch}
            className="mt-10 mx-auto max-w-2xl flex flex-col sm:flex-row items-center gap-3 bg-white/10 dark:bg-black/20 p-2 rounded-2xl border border-slate-700/50 backdrop-blur-md"
          >
            <div className="relative w-full flex-grow">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search colleges by name, city, courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent py-3 pl-11 pr-4 text-sm text-white placeholder-slate-400 border-none outline-none focus:ring-0"
              />
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 transition-colors cursor-pointer"
            >
              <span>Search Now</span>
            </button>
          </form>

          {/* Core Stats */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-slate-800 pt-10 max-w-4xl mx-auto">
            <div>
              <p className="text-3xl font-extrabold text-indigo-400">7+</p>
              <p className="text-xs text-slate-400 uppercase tracking-wider mt-1">Tier-1 Colleges</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-indigo-400">3</p>
              <p className="text-xs text-slate-400 uppercase tracking-wider mt-1">Major Streams</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-indigo-400">100%</p>
              <p className="text-xs text-slate-400 uppercase tracking-wider mt-1">Verified Placements</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-indigo-400">1.68 Cr</p>
              <p className="text-xs text-slate-400 uppercase tracking-wider mt-1">Highest Package</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stream Categories Section */}
      <section className="py-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Explore Colleges by Stream
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Click on any stream to explore listings, view cutoff scores, and compare options within that academic discipline.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Engineering */}
          <Link 
            href="/colleges?stream=Engineering"
            className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 hover:shadow-xl dark:hover:shadow-none hover:-translate-y-1 transition-all duration-300"
          >
            <div className="absolute top-0 left-0 h-1.5 w-full bg-indigo-600" />
            <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/40 p-3 text-indigo-600 dark:text-indigo-400 w-fit group-hover:scale-110 transition-transform">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h3 className="mt-6 text-xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">
              Engineering
            </h3>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Explore premier engineering institutions (IITs, NITs, BITS). View rankings, median packages, and JEE Main / BITSAT cutoff ranks.
            </p>
            <div className="mt-6 flex items-center text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <span>View Colleges</span>
              <span className="ml-1.5 transform group-hover:translate-x-1 transition-transform">&rarr;</span>
            </div>
          </Link>

          {/* Management */}
          <Link 
            href="/colleges?stream=Management"
            className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 hover:shadow-xl dark:hover:shadow-none hover:-translate-y-1 transition-all duration-300"
          >
            <div className="absolute top-0 left-0 h-1.5 w-full bg-emerald-500" />
            <div className="rounded-xl bg-emerald-55 bg-emerald-50 dark:bg-emerald-950/40 p-3 text-emerald-600 dark:text-emerald-400 w-fit group-hover:scale-110 transition-transform">
              <Briefcase className="h-6 w-6" />
            </div>
            <h3 className="mt-6 text-xl font-bold text-slate-900 dark:text-white group-hover:text-emerald-500 transition-colors">
              Management
            </h3>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Find the top business schools (IIMs, FMS). Check average packages, MBA specializations, fees, and CAT percentile cutoffs.
            </p>
            <div className="mt-6 flex items-center text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <span>View Colleges</span>
              <span className="ml-1.5 transform group-hover:translate-x-1 transition-transform">&rarr;</span>
            </div>
          </Link>

          {/* Medical */}
          <Link 
            href="/colleges?stream=Medical"
            className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 hover:shadow-xl dark:hover:shadow-none hover:-translate-y-1 transition-all duration-300"
          >
            <div className="absolute top-0 left-0 h-1.5 w-full bg-rose-500" />
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 p-3 text-rose-600 dark:text-rose-400 w-fit group-hover:scale-110 transition-transform">
              <BookOpen className="h-6 w-6" />
            </div>
            <h3 className="mt-6 text-xl font-bold text-slate-900 dark:text-white group-hover:text-rose-500 transition-colors">
              Medical
            </h3>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Locate leading medical institutions (AIIMS, MAMC). Investigate clinical exposure, student intakes, fees, and NEET ranks.
            </p>
            <div className="mt-6 flex items-center text-xs font-semibold text-rose-600 dark:text-rose-400">
              <span>View Colleges</span>
              <span className="ml-1.5 transform group-hover:translate-x-1 transition-transform">&rarr;</span>
            </div>
          </Link>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="py-20 bg-slate-100 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Why CampusDiscover?
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Everything you need to move from college research to final admission choice in a unified system.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1: Live Compare */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-8 border border-slate-200/50 dark:border-slate-800 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
                <GitCompare className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-lg font-bold text-slate-900 dark:text-white">
                Multi-College Comparison
              </h3>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Add up to 3 universities into your comparison bucket and view them side-by-side. Our system automatically highlights the best performing metrics.
              </p>
            </div>

            {/* Feature 2: Match Predictor */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-8 border border-slate-200/50 dark:border-slate-800 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-lg font-bold text-slate-900 dark:text-white">
                Admission Match Predictor
              </h3>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Enter your exam score or category rank, and filter matching campuses. Get instant Safe, Moderate, and Reach category matches.
              </p>
            </div>

            {/* Feature 3: Verified Reviews */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-8 border border-slate-200/50 dark:border-slate-800 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-lg font-bold text-slate-900 dark:text-white">
                Student Q&A & Reviews
              </h3>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Gain insights from student-submitted feedback. Learn details about campus hostel quality, coding culture, workload, and placement interviews.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-tr from-indigo-600 to-violet-700 px-8 py-12 text-center text-white shadow-xl relative overflow-hidden">
          <div className="absolute -top-10 -left-10 h-40 w-40 rounded-full bg-indigo-500/30 blur-2xl" />
          <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-violet-500/30 blur-2xl" />
          
          <h2 className="text-3xl font-extrabold relative z-10">
            Ready to Shortlist Your Favorites?
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-indigo-100 relative z-10 text-sm">
            Create an account to save comparisons, bookmark colleges, write reviews, and personalized match alerts for your rank.
          </p>
          <div className="mt-8 flex justify-center space-x-4 relative z-10">
            <Link
              href="/register"
              className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-indigo-700 hover:bg-slate-50 transition-colors shadow-md cursor-pointer"
            >
              Sign Up Free
            </Link>
            <Link
              href="/colleges"
              className="rounded-xl border border-indigo-400 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500/20 transition-colors cursor-pointer"
            >
              Start Browsing
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
