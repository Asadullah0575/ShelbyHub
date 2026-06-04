"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { HardDrive, FileText, Tag, Zap, Sparkles, Loader2 } from "lucide-react";
import DataTable from "@/components/DataTable";
import AIInsightPanel from "@/components/AIInsightPanel";
import StreamLoader from "@/components/StreamLoader";
import { Dataset } from "@/lib/api";

export default function DatasetDetailPage() {
  const { id } = useParams();
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [streaming, setStreaming] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/datasets/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setDataset(data.dataset);
        setPreviewData(data.preview);
        setLoading(false);
      });
  }, [id]);

  const handleStreamMore = async () => {
    setStreaming(true);
    const res = await fetch(`/api/datasets/${id}/stream?offset=${previewData.length}&limit=100`);
    const chunk = await res.json();
    setPreviewData((prev) => [...prev, ...chunk.rows]);
    setStreaming(false);
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!dataset) return <div className="p-10 text-slate-500">Dataset not found</div>;

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-8 rounded-2xl border border-slate-800 bg-[#13131f] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-xs font-medium text-indigo-400 border border-indigo-500/20">
                {dataset.format}
              </span>
              <span className="rounded-md bg-cyan-500/10 px-2 py-0.5 text-xs font-medium text-cyan-400 border border-cyan-500/20">
                Live Preview
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">{dataset.name}</h1>
            <p className="text-slate-400 max-w-2xl">{dataset.description}</p>
          </div>
          <button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-500 transition-all">
            <Zap className="h-4 w-4" />
            Stream Data
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-6 text-sm text-slate-400 border-t border-slate-800/60 pt-4">
          <span className="flex items-center gap-1.5">
            <HardDrive className="h-4 w-4 text-slate-500" />
            {formatSize(dataset.sizeBytes)}
          </span>
          <span className="flex items-center gap-1.5">
            <FileText className="h-4 w-4 text-slate-500" />
            {dataset.rowCount?.toLocaleString() ?? "Unknown"} rows
          </span>
          <span className="flex items-center gap-1.5">
            <Tag className="h-4 w-4 text-slate-500" />
            {dataset.tags.join(", ")}
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-[#13131f] p-5">
            <h3 className="mb-4 text-sm font-semibold text-white uppercase tracking-wider">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Columns</span>
                <span className="text-slate-200 font-mono">{dataset.columns?.length ?? "?"}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Format</span>
                <span className="text-slate-200 font-mono">{dataset.format}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Uploaded</span>
                <span className="text-slate-200 font-mono">{new Date(dataset.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          <AIInsightPanel datasetId={dataset.id} previewData={previewData} columns={dataset.columns ?? []} />
        </div>

        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-[#13131f] overflow-hidden">
          <div className="border-b border-slate-800 px-5 py-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              Live Preview
            </h3>
            <span className="text-xs text-slate-500 font-mono">
              Showing {previewData.length} rows
            </span>
          </div>
          <DataTable data={previewData} columns={dataset.columns ?? []} />
          <div className="border-t border-slate-800 p-4 flex justify-center">
            <StreamLoader onLoadMore={handleStreamMore} loading={streaming} />
          </div>
        </div>
      </div>
    </div>
  );
}
