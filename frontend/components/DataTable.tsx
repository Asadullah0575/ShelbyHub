"use client";

interface Props {
  data: any[];
  columns: string[];
}

export default function DataTable({ data, columns }: Props) {
  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-slate-600 text-sm">
        No preview data available
      </div>
    );
  }

  const displayColumns = columns.length > 0 ? columns : Object.keys(data[0]);

  return (
    <div className="overflow-auto max-h-[600px]">
      <table className="w-full text-left text-sm">
        <thead className="sticky top-0 z-10 bg-[#1a1a2e]">
          <tr>
            {displayColumns.map((col) => (
              <th
                key={col}
                className="border-b border-slate-800 px-4 py-3 font-mono text-xs font-medium text-cyan-400 uppercase tracking-wider whitespace-nowrap"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/50">
          {data.map((row, i) => (
            <tr key={i} className="transition-colors hover:bg-slate-800/30">
              {displayColumns.map((col) => (
                <td
                  key={col}
                  className="px-4 py-2.5 text-slate-300 font-mono text-xs whitespace-nowrap max-w-[200px] truncate"
                  title={String(row[col] ?? "")}
                >
                  {String(row[col] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
