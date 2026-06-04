import { Database, Github, Twitter } from "lucide-react";

export default function Footer() {
    return (
        <footer className="border-t border-slate-800/60 bg-[#0a0a0f] py-8">
            <div className="mx-auto max-w-7xl px-6">
                <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                    <div className="flex items-center gap-2">
                        <Database className="h-5 w-5 text-indigo-500" />
                        <span className="text-sm font-semibold text-white">
                            Shelby<span className="text-cyan-400">Hub</span>
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5 rounded-full bg-slate-800/50 px-4 py-1.5 border border-slate-800">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-xs text-slate-400">Powered by</span>
                        <span className="text-xs font-medium text-white">Aptos</span>
                        <span className="text-xs text-slate-600">+</span>
                        <span className="text-xs font-medium text-white">Shelby Protocol</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <a href="#" className="text-slate-500 hover:text-white transition-colors">
                            <Github className="h-4 w-4" />
                        </a>
                        <a href="#" className="text-slate-500 hover:text-white transition-colors">
                            <Twitter className="h-4 w-4" />
                        </a>
                    </div>
                </div>
                <p className="mt-4 text-center text-xs text-slate-600">
                    Decentralized AI dataset marketplace. Built for the future of machine learning.
                </p>
            </div>
        </footer>
    );
}