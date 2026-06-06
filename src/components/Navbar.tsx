"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCompare } from "@/context/CompareContext";
import { 
  GraduationCap, 
  Search, 
  GitCompare, 
  TrendingUp, 
  User as UserIcon, 
  LogOut, 
  Menu, 
  X 
} from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { compareList } = useCompare();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-slate-50/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between items-center">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2 group">
              <div className="rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 p-2 text-white shadow-md shadow-indigo-200 dark:shadow-none transition-transform group-hover:scale-105">
                <GraduationCap className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-slate-900 to-indigo-950 bg-clip-text text-transparent dark:from-white dark:to-indigo-200">
                CampusDiscover
              </span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              href="/colleges"
              className={`flex items-center space-x-1.5 text-sm font-medium transition-colors ${
                isActive("/colleges")
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <Search className="h-4 w-4" />
              <span>Search Colleges</span>
            </Link>

            <Link
              href="/compare"
              className={`flex items-center space-x-1.5 text-sm font-medium transition-colors relative ${
                isActive("/compare")
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <GitCompare className="h-4 w-4" />
              <span>Compare</span>
              {compareList.length > 0 && (
                <span className="absolute -top-2 -right-3.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white shadow-sm ring-2 ring-slate-50 dark:ring-slate-950 animate-pulse">
                  {compareList.length}
                </span>
              )}
            </Link>

            <Link
              href="/predictor"
              className={`flex items-center space-x-1.5 text-sm font-medium transition-colors ${
                isActive("/predictor")
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <TrendingUp className="h-4 w-4" />
              <span>Predictor Tool</span>
            </Link>
          </div>

          {/* User Auth Buttons / Profile */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <Link
                  href="/dashboard"
                  className={`flex items-center space-x-1.5 text-sm font-medium transition-colors ${
                    isActive("/dashboard")
                      ? "text-indigo-600 dark:text-indigo-400"
                      : "text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  <UserIcon className="h-4 w-4" />
                  <span>{user.name.split(" ")[0]}</span>
                </Link>
                <button
                  onClick={logout}
                  className="flex items-center space-x-1.5 text-sm font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  href="/login"
                  className="text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-white transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-indigo-200 dark:shadow-none hover:bg-indigo-500 transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white focus:outline-none"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-3 space-y-3">
          <Link
            href="/colleges"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center space-x-2 rounded-lg px-3 py-2 text-base font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Search className="h-5 w-5" />
            <span>Search Colleges</span>
          </Link>
          <Link
            href="/compare"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between rounded-lg px-3 py-2 text-base font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <div className="flex items-center space-x-2">
              <GitCompare className="h-5 w-5" />
              <span>Compare</span>
            </div>
            {compareList.length > 0 && (
              <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-bold text-white">
                {compareList.length}
              </span>
            )}
          </Link>
          <Link
            href="/predictor"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center space-x-2 rounded-lg px-3 py-2 text-base font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <TrendingUp className="h-5 w-5" />
            <span>Predictor Tool</span>
          </Link>
          
          <hr className="border-slate-200 dark:border-slate-800" />
          
          {user ? (
            <div className="space-y-1">
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-2 rounded-lg px-3 py-2 text-base font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <UserIcon className="h-5 w-5" />
                <span>Dashboard ({user.name})</span>
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="flex w-full items-center space-x-2 rounded-lg px-3 py-2 text-base font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500 shadow-sm"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
