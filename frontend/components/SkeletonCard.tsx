export default function SkeletonCard() {
    return (
        <div className="rounded-2xl border card-bg p-5">
            <style jsx>{`
        @keyframes shimmer {
          0% { opacity: 0.3; }
          50% { opacity: 0.7; }
          100% { opacity: 0.3; }
        }
        .shimmer {
          animation: shimmer 1.5s ease-in-out infinite;
          background: #1e293b;
        }
      `}</style>
            <div className="mb-4 flex items-start justify-between">
                <div className="h-10 w-10 rounded-xl shimmer" />
                <div className="h-5 w-16 rounded-full shimmer" />
            </div>
            <div className="mb-2 h-5 w-3/4 rounded shimmer" />
            <div className="mb-4 h-4 w-full rounded shimmer" />
            <div className="mb-4 h-4 w-2/3 rounded shimmer" />
            <div className="flex gap-1.5 mb-4">
                <div className="h-4 w-14 rounded shimmer" />
                <div className="h-4 w-14 rounded shimmer" />
            </div>
            <div className="flex items-center justify-between border-t border-slate-800/60 pt-4">
                <div className="flex gap-3">
                    <div className="h-3 w-16 rounded shimmer" />
                    <div className="h-3 w-16 rounded shimmer" />
                </div>
                <div className="h-4 w-4 rounded shimmer" />
            </div>
        </div>
    );
}