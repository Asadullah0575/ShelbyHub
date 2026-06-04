"use client";

import Link from "next/link";
import { FileText, HardDrive, ArrowRight, Database, Trash2 } from "lucide-react";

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

interface Props {
  dataset: Dataset;
  onDelete?: (id: string) => void;
  deleting?: boolean;
}

export default function DatasetCard({ dataset, onDelete, deleting }: Props) {
  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  return (
    <div className="group relative">
      <Link href={`/dataset/${dataset.id}`}>
        <div className="relative rounded-2xl border card-bg p-5 transition-all hover:border-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-0.5">
          <div className="mb-4 flex items-start justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Database className="h-5 w-5" />
            </div>
            <span className="rounded-full bg-slate-200 dark:bg-slate-800 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400">
              {dataset.format}
            </span>
          </div>

          <h3 className="mb-1 text-base font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">
            {dataset.name}
          </h3>
          <p className="mb-4 line-clamp-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            {dataset.description}
          </p>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {dataset.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-slate-200/60 dark:border-slate-800/60 pt-4 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <HardDrive className="h-3.5 w-3.5" />
                {formatSize(dataset.sizeBytes)}
              </span>
              <span className="flex items-center gap-1">
                <FileText className="h-3.5 w-3.5" />
                {dataset.rowCount?.toLocaleString() ?? "?"} rows
              </span>
            </div>
            <div className="flex items-center gap-2">
              {dataset.owner !== "0xanonymous" && (
                <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  On-chain
                </span>
              )}
              <ArrowRight className="h-4 w-4 text-slate-400 dark:text-slate-600 transition-all group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5" />
            </div>
          </div>
        </div>
      </Link>

      {/* Delete Button */}
      {onDelete && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (confirm(`Delete "${dataset.name}"? This cannot be undone.`)) {
              onDelete(dataset.id);
            }
          }}
          disabled={deleting}
          className="absolute top-3 right-3 z-10 rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-500 dark:hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
          title="Delete dataset"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}