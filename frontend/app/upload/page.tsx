"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, File, X, Loader2, CheckCircle2, Wallet, Lock } from "lucide-react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { showToast } from "@/components/Toast";

const ALLOWED_TYPES = [".csv", ".json", ".parquet", ".jsonl", ".txt"];

export default function UploadPage() {
  const router = useRouter();
  const { account, connected, connect, wallets } = useWallet();
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [metadata, setMetadata] = useState({ name: "", description: "", tags: "" });

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else setDragActive(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) setFiles([e.dataTransfer.files[0]]);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setFiles([e.target.files[0]]);
  };

  const removeFile = () => setFiles([]);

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

  const handleUpload = async () => {
    if (!files.length || !metadata.name) return;
    if (!connected || !account?.address) {
      alert("Please connect your wallet first");
      return;
    }
    setUploading(true);

    const formData = new FormData();
    formData.append("file", files[0]);
    formData.append("metadata", JSON.stringify({
      name: metadata.name,
      description: metadata.description,
      tags: metadata.tags,
      owner: account.address.toString(),
    }));

    try {
      const res = await fetch("/api/datasets/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        showToast("Dataset uploaded successfully!", "success");
        router.push("/");
      } else {
        showToast("Upload failed: " + (data.error || "Unknown error"), "error");
      }
    } catch (err) {
      showToast("Upload failed. Backend may be offline.", "error");
    } finally {
      setUploading(false);
    }
  };

  if (!connected) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20 text-center page-bg">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <Lock className="h-10 w-10 text-slate-400 dark:text-slate-500" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">Connect Wallet to Upload</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-md mx-auto">
          Dataset ownership is recorded on the Aptos blockchain. Connect your wallet to upload, own, and monetize your datasets.
        </p>
        <button
          onClick={handleConnect}
          className="flex items-center gap-2 mx-auto rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-500 transition-all"
        >
          <Wallet className="h-5 w-5" />
          Connect Wallet
        </button>
        <p className="mt-4 text-xs text-slate-500 dark:text-slate-600">
          Don't have a wallet?{" "}
          <a href="https://petra.app/" target="_blank" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300">
            Install Petra
          </a>
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 page-bg">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <div className="flex h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            Wallet Connected
          </span>
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Upload Dataset</h1>
        <p className="text-slate-500 dark:text-slate-400">Your dataset will be owned by {account?.address?.toString()?.slice(0, 6)}...{account?.address?.toString()?.slice(-4)}</p>
      </div>

      <div className="space-y-6">
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative rounded-2xl border-2 border-dashed p-10 text-center transition-all ${dragActive
            ? "border-cyan-400 bg-cyan-400/5"
            : "border-slate-300 dark:border-slate-700 bg-white dark:bg-[#13131f] hover:border-slate-400 dark:hover:border-slate-600"
            }`}
        >
          <input
            type="file"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            onChange={handleFileInput}
            accept={ALLOWED_TYPES.join(",")}
          />
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10">
            <UploadCloud className={`h-8 w-8 ${dragActive ? "text-cyan-500 dark:text-cyan-400" : "text-indigo-600 dark:text-indigo-400"}`} />
          </div>
          <p className="mb-1 text-sm font-medium text-slate-900 dark:text-white">
            {dragActive ? "Drop your file here" : "Drag & drop your dataset"}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-500">
            Supports {ALLOWED_TYPES.join(", ")} up to 10GB
          </p>
        </div>

        {files.length > 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#13131f] p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10">
                <File className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{files[0].name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-500">
                  {(files[0].size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button onClick={removeFile} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-white transition-colors">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#13131f] p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">Dataset Info</h3>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500 dark:text-slate-400">Name</label>
            <input
              type="text"
              value={metadata.name}
              onChange={(e) => setMetadata({ ...metadata, name: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0a0a0f] px-3 text-sm text-slate-900 dark:text-white focus:border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              placeholder="e.g., Financial Fraud Detection 2024"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500 dark:text-slate-400">Description</label>
            <textarea
              value={metadata.description}
              onChange={(e) => setMetadata({ ...metadata, description: e.target.value })}
              rows={3}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0a0a0f] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
              placeholder="Describe the dataset contents, source, and intended use..."
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500 dark:text-slate-400">Tags (comma separated)</label>
            <input
              type="text"
              value={metadata.tags}
              onChange={(e) => setMetadata({ ...metadata, tags: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0a0a0f] px-3 text-sm text-slate-900 dark:text-white focus:border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              placeholder="NLP, Finance, Classification"
            />
          </div>
        </div>

        <button
          onClick={handleUpload}
          disabled={!files.length || !metadata.name || uploading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-medium text-white shadow-lg shadow-indigo-500/20 transition-all hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading... {progress}%
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" />
              Upload to Shelby Network
            </>
          )}
        </button>
      </div>
    </div>
  );
}