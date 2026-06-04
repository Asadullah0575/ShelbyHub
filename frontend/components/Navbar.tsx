"use client";

import Link from "next/link";
import { Database, Upload, Search, Wallet, LogOut, Lock, Sun, Moon } from "lucide-react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useState, useEffect } from "react";

export default function Navbar() {
  const { account, connected, connect, disconnect, wallets } = useWallet();
  const [mounted, setMounted] = useState(false);
  const [dark, setDark] = useState(true);

  useEffect(() => {
    setMounted(true);
    // Check saved preference
    const saved = localStorage.getItem("theme");
    if (saved) {
      setDark(saved === "dark");
      document.documentElement.classList.toggle("dark", saved === "dark");
    } else {
      // Default to dark if no preference saved
      document.documentElement.classList.add("dark");
      setDark(true);
    }
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem("theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  };

  const formatAddress = (addr: any) => {
    const str = typeof addr === "string" ? addr : addr?.toString?.() || "";
    return str ? `${str.slice(0, 6)}...${str.slice(-4)}` : "";
  };

  const handleConnect = async () => {
    if (wallets.length === 0) {
      alert("No Aptos wallets detected. Please install Petra from https://petra.app/");
      window.open("https://petra.app/", "_blank");
      return;
    }
    try {
      const wallet = wallets.find((w: any) => w.name === "Petra") || wallets[0];
      await connect(wallet.name);
    } catch (err) {
      console.error("Connection error:", err);
    }
  };

  if (!mounted) return null;

  return (
    <nav className="sticky top-0 z-50 border-b backdrop-blur-xl nav-bg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-all">
            <Database className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Shelby<span className="text-indigo-600 dark:text-cyan-400">Hub</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-slate-500 dark:text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200"
          >
            <Search className="h-4 w-4" />
            Explore
          </Link>

          {connected ? (
            <Link
              href="/upload"
              className="flex items-center gap-2 rounded-lg bg-indigo-600/10 dark:bg-indigo-600/10 px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 transition-all hover:bg-indigo-600/20 border border-indigo-500/20"
            >
              <Upload className="h-4 w-4" />
              Upload
            </Link>
          ) : (
            <Link
              href="/upload"
              className="flex items-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-800/50 px-4 py-2 text-sm font-medium text-slate-400 transition-all hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
            >
              <Lock className="h-4 w-4" />
              Upload
            </Link>
          )}

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {connected && account?.address ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <Wallet className="h-4 w-4" />
                <span className="font-mono text-xs">{formatAddress(account.address)}</span>
              </div>
              <button
                onClick={disconnect}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                title="Disconnect"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleConnect}
              className="flex items-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 transition-all hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700"
            >
              <Wallet className="h-4 w-4" />
              Connect
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}