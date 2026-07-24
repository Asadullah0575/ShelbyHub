"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Database,
  Upload,
  Search,
  Shield,
  Zap,
  Globe,
  TrendingUp,
  ArrowRight,
  BarChart3,
  Lock,
  Cpu,
} from "lucide-react";

interface Dataset {
  id: string;
  name: string;
  description: string;
  format: string;
  sizeBytes: number;
  rowCount: number;
  tags: string[];
  createdAt: string;
  owner: string;
}

const features = [
  {
    icon: Upload,
    title: "Upload & Monetize",
    description:
      "Upload your datasets in CSV, JSON, Parquet, or TXT formats. Set your own price and earn every time someone accesses your data.",
  },
  {
    icon: Search,
    title: "Discover & Explore",
    description:
      "Browse thousands of curated datasets across NLP, Computer Vision, Finance, Healthcare, and more. Preview before you buy.",
  },
  {
    icon: Shield,
    title: "On-Chain Provenance",
    description:
      "Every dataset is registered on-chain with immutable provenance. Know exactly where your data comes from and who created it.",
  },
  {
    icon: Cpu,
    title: "AI-Powered Insights",
    description:
      "Get automatic data profiling, anomaly detection, and quality scores powered by machine learning models.",
  },
  {
    icon: Lock,
    title: "Secure Access Control",
    description:
      "Granular permissions and encrypted access. Your data stays protected while remaining discoverable.",
  },
  {
    icon: TrendingUp,
    title: "Real-Time Analytics",
    description:
      "Track downloads, revenue, and dataset performance in real-time with beautiful dashboards.",
  },
];

const steps = [
  {
    step: "01",
    title: "Connect Wallet",
    description: "Link your Aptos wallet to start uploading or purchasing datasets.",
  },
  {
    step: "02",
    title: "Upload or Browse",
    description: "Share your data with the world or find the perfect dataset for your project.",
  },
  {
    step: "03",
    title: "Stream & Analyze",
    description: "Access data instantly with live previews and built-in AI insights.",
  },
];

function formatSize(bytes: number) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const [datasets, setDatasets] = useState<Dataset[]>([]);

  useEffect(() => {
    setMounted(true);
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/datasets`)
      .then((res) => res.json())
      .then((data) => setDatasets(data))
      .catch(() => setDatasets([]));
  }, []);

  const totalRows = datasets.reduce((sum, d) => sum + (d.rowCount || 0), 0);
  const totalSize = datasets.reduce((sum, d) => sum + (d.sizeBytes || 0), 0);

  const stats = [
    { label: "Datasets", value: datasets.length.toString(), icon: Database },
    { label: "Data Points", value: totalRows >= 1000000 ? (totalRows / 1000000).toFixed(1) + "M+" : totalRows >= 1000 ? (totalRows / 1000).toFixed(1) + "K+" : totalRows.toString(), icon: BarChart3 },
    { label: "Total Size", value: formatSize(totalSize), icon: Globe },
    { label: "Uptime", value: "99.9%", icon: Zap },
  ];

  if (!mounted) return null;

  return (
    <div className="min-h-screen page-bg">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="absolute top-20 -left-20 h-72 w-72 rounded-full bg-purple-500/10 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/5 px-4 py-1.5 text-sm text-indigo-600 dark:text-indigo-400">
            <Zap className="h-4 w-4" />
            <span>Decentralized AI Data Marketplace</span>
          </div>

          <h1 className="mx-auto max-w-4xl text-5xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-6xl lg:text-7xl">
            The Future of{" "}
            <span className="text-gradient">Data Exchange</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            Upload, discover, and monetize high-quality datasets on-chain.
            Built for AI researchers, data scientists, and creators who demand transparency.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/explore"
              className="group flex items-center gap-2 rounded-xl bg-indigo-600 px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:bg-indigo-700 hover:shadow-indigo-500/40 hover:-translate-y-0.5"
            >
              <Search className="h-4 w-4" />
              Explore Datasets
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/upload"
              className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 px-8 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300 transition-all hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600"
            >
              <Upload className="h-4 w-4" />
              Upload Dataset
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 gap-8 sm:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl card-bg p-6 text-center"
              >
                <stat.icon className="mx-auto h-6 w-6 text-indigo-600 dark:text-indigo-400 mb-3" />
                <div className="text-2xl font-bold text-slate-900 dark:text-white">
                  {stat.value}
                </div>
                <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 border-t border-slate-200 dark:border-slate-800/60">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Everything you need to{" "}
              <span className="text-gradient">work with data</span>
            </h2>
            <p className="mt-4 text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
              From upload to analysis, ShelbyHub provides the tools to make data work for you.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl card-bg p-6 transition-all hover:border-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-0.5"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 transition-colors group-hover:bg-indigo-500/20">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 border-t border-slate-200 dark:border-slate-800/60">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Get started in{" "}
              <span className="text-gradient">three steps</span>
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((item, i) => (
              <div key={item.step} className="relative text-center">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-[80%] border-t border-dashed border-slate-300 dark:border-slate-700" />
                )}
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white shadow-lg shadow-indigo-500/25">
                  {item.step}
                </div>
                <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xs mx-auto">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 border-t border-slate-200 dark:border-slate-800/60">
        <div className="mx-auto max-w-4xl px-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800 p-12 text-center shadow-2xl shadow-indigo-500/20">
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 left-0 h-full w-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.2),transparent_50%)]" />
            </div>
            <div className="relative">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Ready to share your data?
              </h2>
              <p className="mt-4 text-lg text-indigo-100 max-w-xl mx-auto">
                Join thousands of data creators and researchers building the future of AI together.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/upload"
                  className="flex items-center gap-2 rounded-xl bg-white px-8 py-4 text-sm font-semibold text-indigo-600 shadow-lg transition-all hover:bg-indigo-50 hover:-translate-y-0.5"
                >
                  <Upload className="h-4 w-4" />
                  Start Uploading
                </Link>
                <Link
                  href="/explore"
                  className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-8 py-4 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
                >
                  <Search className="h-4 w-4" />
                  Browse Datasets
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/60 py-12">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600">
                <Database className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-900 dark:text-white">
                Shelby<span className="text-indigo-600 dark:text-cyan-400">Hub</span>
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              © 2024 ShelbyHub. Decentralized AI Data Marketplace.
            </p>
            <div className="flex items-center gap-6">
              <Link href="/explore" className="text-sm text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                Explore
              </Link>
              <Link href="/upload" className="text-sm text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                Upload
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}