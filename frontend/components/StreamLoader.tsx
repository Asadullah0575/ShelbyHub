"use client";

import { Loader2, ChevronDown } from "lucide-react";

interface Props {
  onLoadMore: () => void;
  loading: boolean;
}

export default function StreamLoader({ onLoadMore, loading }: Props) {
  return (
    <button
      onClick={onLoadMore}
      disabled={loading}
      className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2 text-sm text-slate-300 transition-all hover:bg-slate-800 hover:text-white disabled:opacity-50"
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Streaming more data...
        </>
      ) : (
        <>
          <ChevronDown className="h-4 w-4" />
          Load more rows
        </>
      )}
    </button>
  );
}
