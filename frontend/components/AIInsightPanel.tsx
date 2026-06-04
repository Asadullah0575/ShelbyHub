"use client";

import { useState, useMemo } from "react";
import { Sparkles, Loader2, Lightbulb, AlertTriangle, BarChart3, Hash, Type, Binary } from "lucide-react";

interface Props {
  datasetId: string;
  previewData?: any[];
  columns?: string[];
}

export default function AIInsightPanel({ datasetId, previewData = [], columns = [] }: Props) {
  const [loading, setLoading] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);

  // Compute real stats from preview data
  const analysis = useMemo(() => {
    if (!previewData.length || !columns.length) return null;

    const stats: Record<string, any> = {};
    let totalNulls = 0;
    let totalCells = previewData.length * columns.length;

    columns.forEach((col) => {
      const values = previewData.map((row) => row[col]).filter((v) => v !== undefined && v !== null && v !== "");
      const allValues = previewData.map((row) => row[col]);
      const nullCount = allValues.filter((v) => v === undefined || v === null || v === "").length;
      totalNulls += nullCount;

      // Detect type
      const numericCount = values.filter((v) => !isNaN(parseFloat(v)) && isFinite(v)).length;
      const isNumeric = numericCount / (values.length || 1) > 0.8;
      const isBoolean = values.every((v) => ["true", "false", "0", "1", "yes", "no"].includes(String(v).toLowerCase()));
      const uniqueCount = new Set(values.map(String)).size;
      const isCategorical = !isNumeric && uniqueCount <= Math.min(values.length * 0.1, 20);

      if (isNumeric) {
        const nums = values.map((v) => parseFloat(v)).filter((v) => !isNaN(v));
        const sum = nums.reduce((a, b) => a + b, 0);
        const mean = sum / nums.length;
        const sorted = [...nums].sort((a, b) => a - b);
        const median = sorted[Math.floor(sorted.length / 2)];
        const min = sorted[0];
        const max = sorted[sorted.length - 1];
        const stdDev = Math.sqrt(nums.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / nums.length);

        stats[col] = {
          type: "numeric",
          nullCount,
          mean: mean.toFixed(2),
          median: median.toFixed(2),
          min: min.toFixed(2),
          max: max.toFixed(2),
          stdDev: stdDev.toFixed(2),
          range: (max - min).toFixed(2),
          outlierCount: nums.filter((n) => Math.abs(n - mean) > 2 * stdDev).length,
        };
      } else if (isBoolean) {
        const trueCount = values.filter((v) => ["true", "1", "yes"].includes(String(v).toLowerCase())).length;
        stats[col] = {
          type: "boolean",
          nullCount,
          trueCount,
          falseCount: values.length - trueCount,
          truePct: ((trueCount / values.length) * 100).toFixed(1),
        };
      } else if (isCategorical) {
        const freq: Record<string, number> = {};
        values.forEach((v) => { freq[String(v)] = (freq[String(v)] || 0) + 1; });
        const topValue = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
        stats[col] = {
          type: "categorical",
          nullCount,
          uniqueCount,
          topCategory: topValue?.[0] || "N/A",
          topPct: ((topValue?.[1] || 0) / values.length * 100).toFixed(1),
        };
      } else {
        const lengths = values.map((v) => String(v).length);
        const avgLen = (lengths.reduce((a, b) => a + b, 0) / lengths.length).toFixed(0);
        stats[col] = {
          type: "text",
          nullCount,
          avgLength: avgLen,
          uniqueCount,
          sample: values.slice(0, 3),
        };
      }
    });

    const nullPct = ((totalNulls / totalCells) * 100).toFixed(1);
    const numericCols = Object.entries(stats).filter(([, s]) => s.type === "numeric");
    const hasOutliers = numericCols.some(([, s]) => s.outlierCount > 0);
    const hasNulls = totalNulls > 0;

    // Generate plain-English summary
    const colTypes = Object.values(stats).map((s: any) => s.type);
    const typeCounts: Record<string, number> = {};
    colTypes.forEach((t) => { typeCounts[t] = (typeCounts[t] || 0) + 1; });

    let summary = `This dataset contains ${previewData.length.toLocaleString()} rows and ${columns.length} columns. `;
    const typeDesc = Object.entries(typeCounts)
      .map(([t, c]) => `${c} ${t}${c > 1 ? "s" : ""}`)
      .join(", ");
    summary += `Column types: ${typeDesc}. `;

    if (hasNulls) {
      summary += `⚠️ ${totalNulls} missing values detected (${nullPct}% of all cells). `;
    } else {
      summary += `✅ No missing values detected. `;
    }

    if (hasOutliers) {
      const outlierCols = numericCols.filter(([, s]) => s.outlierCount > 0).map(([name]) => name);
      summary += `⚠️ Potential outliers found in: ${outlierCols.join(", ")}. `;
    }

    // Recommendations
    const recs: string[] = [];
    if (hasNulls) recs.push("Consider imputation or row removal for missing values.");
    if (hasOutliers) recs.push("Review outlier values — they may be errors or genuine anomalies.");
    if (typeCounts["numeric"] && typeCounts["numeric"] > 3) recs.push("Apply standard scaling to numeric features before model training.");
    if (typeCounts["categorical"] && typeCounts["categorical"] > 0) recs.push("One-hot encode or target-encode categorical columns.");
    if (typeCounts["text"] && typeCounts["text"] > 0) recs.push("Text columns may need tokenization or embedding for NLP tasks.");
    if (recs.length === 0) recs.push("Dataset looks clean — ready for modeling.");

    return {
      summary,
      stats,
      recommendations: recs,
      totalRows: previewData.length,
      totalColumns: columns.length,
      nullPct,
      hasOutliers,
      hasNulls,
    };
  }, [previewData, columns]);

  const generateInsight = async () => {
    setLoading(true);
    // Simulate "thinking" delay for UX
    await new Promise((r) => setTimeout(r, 800));
    setShowAnalysis(true);
    setLoading(false);
  };

  if (!analysis) {
    return (
      <div className="rounded-2xl border card-bg p-5">
        <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2 mb-4">
          <Sparkles className="h-4 w-4 text-purple-400" />
          AI Insights
        </h3>
        <p className="text-sm text-slate-500">Upload a dataset to see AI analysis.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border card-bg p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-purple-400" />
          AI Insights
        </h3>
      </div>

      {!showAnalysis && !loading && (
        <div className="text-center py-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-purple-500/10">
            <Lightbulb className="h-6 w-6 text-purple-400" />
          </div>
          <p className="mb-4 text-sm text-slate-500">
            Analyze {analysis.totalRows.toLocaleString()} rows for patterns, anomalies, and preprocessing recommendations.
          </p>
          <button
            onClick={generateInsight}
            className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-purple-500/20 hover:bg-purple-500 transition-all"
          >
            Analyze Dataset
          </button>
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center py-8 gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-purple-500" />
          <p className="text-sm text-slate-500">Computing statistics...</p>
        </div>
      )}

      {showAnalysis && (
        <div className="space-y-5">
          {/* Summary */}
          <div className="rounded-xl bg-purple-500/5 border border-purple-500/10 p-4">
            <p className="text-sm text-slate-300 leading-relaxed">{analysis.summary}</p>
          </div>

          {/* Quick Stats Grid */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <BarChart3 className="h-3.5 w-3.5" />
              Column Breakdown
            </h4>
            <div className="space-y-2 max-h-[280px] overflow-auto pr-1">
              {Object.entries(analysis.stats).map(([colName, stat]: [string, any]) => (
                <div key={colName} className="rounded-lg bg-slate-800/40 border border-slate-800 p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono font-medium text-cyan-400">{colName}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-medium ${stat.type === "numeric" ? "bg-emerald-500/10 text-emerald-400" :
                        stat.type === "categorical" ? "bg-amber-500/10 text-amber-400" :
                          stat.type === "boolean" ? "bg-blue-500/10 text-blue-400" :
                            "bg-slate-500/10 text-slate-400"
                      }`}>
                      {stat.type}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-slate-400">
                    {stat.type === "numeric" && (
                      <>
                        <span>Mean: <span className="text-slate-200 font-mono">{stat.mean}</span></span>
                        <span>Median: <span className="text-slate-200 font-mono">{stat.median}</span></span>
                        <span>Range: <span className="text-slate-200 font-mono">{stat.min} – {stat.max}</span></span>
                        <span>StdDev: <span className="text-slate-200 font-mono">{stat.stdDev}</span></span>
                        {stat.outlierCount > 0 && (
                          <span className="col-span-2 text-amber-400 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            {stat.outlierCount} outliers detected
                          </span>
                        )}
                      </>
                    )}
                    {stat.type === "boolean" && (
                      <>
                        <span>True: <span className="text-slate-200 font-mono">{stat.truePct}%</span></span>
                        <span>False: <span className="text-slate-200 font-mono">{(100 - parseFloat(stat.truePct)).toFixed(1)}%</span></span>
                      </>
                    )}
                    {stat.type === "categorical" && (
                      <>
                        <span>Unique: <span className="text-slate-200 font-mono">{stat.uniqueCount}</span></span>
                        <span>Top: <span className="text-slate-200 font-mono">{stat.topCategory} ({stat.topPct}%)</span></span>
                      </>
                    )}
                    {stat.type === "text" && (
                      <>
                        <span>Avg Length: <span className="text-slate-200 font-mono">{stat.avgLength} chars</span></span>
                        <span>Unique: <span className="text-slate-200 font-mono">{stat.uniqueCount}</span></span>
                      </>
                    )}
                    {stat.nullCount > 0 && (
                      <span className="col-span-2 text-amber-400 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        {stat.nullCount} missing values
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Hash className="h-3.5 w-3.5" />
              Recommendations
            </h4>
            <ul className="space-y-1.5">
              {analysis.recommendations.map((rec, i) => (
                <li key={i} className="text-xs text-slate-400 flex items-start gap-2">
                  <span className="text-cyan-500 mt-0.5">›</span>
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          <button
            onClick={() => setShowAnalysis(false)}
            className="w-full rounded-lg border border-slate-700 bg-slate-800/30 py-2 text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
          >
            Hide Analysis
          </button>
        </div>
      )}
    </div>
  );
}