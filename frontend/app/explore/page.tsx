"use client";

import { useEffect, useState } from "react";
import { Search, Loader2, Database } from "lucide-react";
import DatasetCard from "@/components/DatasetCard";
import { showToast } from "@/components/Toast";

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

export default function ExplorePage() {
    const [datasets, setDatasets] = useState<Dataset[]>([]);
    const [filtered, setFiltered] = useState<Dataset[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const fetchDatasets = () => {
        setLoading(true);
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/datasets`)
            .then((res) => res.json())
            .then((data) => {
                setDatasets(data);
                setFiltered(data);
                setLoading(false);
            })
            .catch((err) => {
                setError("Failed to load datasets. Is the backend running?");
                setLoading(false);
                console.error(err);
            });
    };

    useEffect(() => {
        fetchDatasets();
    }, []);

    useEffect(() => {
        if (!search.trim()) {
            setFiltered(datasets);
            return;
        }
        const q = search.toLowerCase();
        setFiltered(
            datasets.filter(
                (d) =>
                    d.name.toLowerCase().includes(q) ||
                    d.description.toLowerCase().includes(q) ||
                    d.tags.some((t) => t.toLowerCase().includes(q))
            )
        );
    }, [search, datasets]);

    const handleDelete = async (id: string) => {
        setDeletingId(id);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/datasets/${id}`, {
                method: "DELETE",
            });
            const data = await res.json();
            if (data.success) {
                setDatasets((prev) => prev.filter((d) => d.id !== id));
                showToast("Dataset deleted successfully", "success");
            } else {
                showToast("Failed to delete dataset", "error");
            }
        } catch (err) {
            showToast("Error deleting dataset", "error");
            console.error(err);
        } finally {
            setDeletingId(null);
        }
    };

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center page-bg">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-indigo-400" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex h-[60vh] flex-col items-center justify-center page-bg px-6">
                <Database className="h-12 w-12 text-slate-400 mb-4" />
                <p className="text-slate-600 dark:text-slate-400 text-center">{error}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen page-bg">
            <div className="mx-auto max-w-7xl px-6 py-10">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                        Explore Datasets
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        {datasets.length} dataset{datasets.length !== 1 ? "s" : ""} available
                    </p>
                </div>

                {/* Search */}
                <div className="mb-8 relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by name, description, or tags..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#13131f] pl-10 pr-4 text-sm text-slate-900 dark:text-white focus:border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                </div>

                {/* Dataset Grid */}
                {filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Database className="h-12 w-12 text-slate-400 mb-4" />
                        <p className="text-slate-500 dark:text-slate-400 text-center">
                            {search ? "No datasets match your search." : "No datasets yet. Upload one to get started!"}
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {filtered.map((dataset) => (
                            <DatasetCard
                                key={dataset.id}
                                dataset={dataset}
                                onDelete={handleDelete}
                                deleting={deletingId === dataset.id}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}