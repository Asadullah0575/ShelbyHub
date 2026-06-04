"use client";

import { useState, useEffect, useCallback, ReactNode } from "react";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

// Global state outside React
let toastQueue: Toast[] = [];
let listeners: Array<(toasts: Toast[]) => void> = [];

function notifyListeners() {
    listeners.forEach((listener) => listener([...toastQueue]));
}

// Global function — can be called from anywhere, no hooks needed
export function showToast(message: string, type: ToastType = "info") {
    const id = Math.random().toString(36).slice(2);
    toastQueue = [...toastQueue, { id, message, type }];
    notifyListeners();
    setTimeout(() => {
        toastQueue = toastQueue.filter((t) => t.id !== id);
        notifyListeners();
    }, 4000);
}

// Provider component — only this uses hooks
export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    useEffect(() => {
        const listener = (newToasts: Toast[]) => setToasts(newToasts);
        listeners.push(listener);
        return () => {
            listeners = listeners.filter((l) => l !== listener);
        };
    }, []);

    const removeToast = useCallback((id: string) => {
        toastQueue = toastQueue.filter((t) => t.id !== id);
        notifyListeners();
    }, []);

    const icons = {
        success: <CheckCircle className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />,
        error: <AlertCircle className="h-4 w-4 text-red-500 dark:text-red-400" />,
        info: <Info className="h-4 w-4 text-cyan-500 dark:text-cyan-400" />,
    };

    const borders = {
        success: "border-emerald-500/20",
        error: "border-red-500/20",
        info: "border-cyan-500/20",
    };

    return (
        <>
            {children}
            <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={`flex items-center gap-3 rounded-xl border ${borders[toast.type]} toast-bg px-4 py-3 shadow-xl shadow-black/10 dark:shadow-black/20`}
                    >
                        {icons[toast.type]}
                        <span className="text-sm text-slate-700 dark:text-slate-200">{toast.message}</span>
                        <button onClick={() => removeToast(toast.id)} className="ml-2 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300">
                            <X className="h-3.5 w-3.5" />
                        </button>
                    </div>
                ))}
            </div>
        </>
    );
}