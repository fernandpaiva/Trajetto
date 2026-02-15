"use client";

import { useState, useEffect, useRef } from "react";
import { geocode, GeocodeResult } from "@/lib/api";
import { MapPin, Loader2 } from "lucide-react";

interface SearchInputProps {
    label?: string;
    icon?: React.ReactNode;
    onSelect: (result: GeocodeResult) => void;
    placeholder?: string;
    className?: string;
}

export default function SearchInput({
    label,
    icon,
    onSelect,
    placeholder = "Buscar endereço...",
    className = "",
}: SearchInputProps) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<GeocodeResult[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [selected, setSelected] = useState<string>("");
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleChange = (value: string) => {
        setQuery(value);
        setSelected("");

        if (timeoutRef.current) clearTimeout(timeoutRef.current);

        if (value.length < 3) {
            setResults([]);
            setIsOpen(false);
            return;
        }

        setIsLoading(true);
        timeoutRef.current = setTimeout(async () => {
            try {
                const data = await geocode(value);
                setResults(data);
                setIsOpen(data.length > 0);
            } catch {
                setResults([]);
            } finally {
                setIsLoading(false);
            }
        }, 400);
    };

    const handleSelect = (result: GeocodeResult) => {
        setSelected(result.label);
        setQuery(result.label);
        setIsOpen(false);
        onSelect(result);
    };

    return (
        <div
            className={`search-input-wrapper relative ${isOpen ? "z-50" : "z-1"}`}
            ref={wrapperRef}
        >
            {label && (
                <label className="search-label flex items-center gap-2 text-xs font-bold text-slate-400 mb-2 uppercase tracking-wide">
                    {icon}
                    {label}
                </label>
            )}
            <div className={`search-input-container relative ${className}`}>
                <input
                    type="text"
                    className="search-input w-full p-3 pl-10 bg-[#0f0f1a] border border-[rgba(255,255,255,0.08)] rounded-xl text-white text-sm font-medium transition-all focus:border-[#6366f1] focus:shadow-[0_0_0_3px_rgba(99,102,241,0.25)] focus:bg-[#161625] outline-none placeholder:text-slate-500/60"
                    value={query}
                    onChange={(e) => handleChange(e.target.value)}
                    placeholder={placeholder}
                    onFocus={() => {
                        if (results.length > 0 && !selected) setIsOpen(true);
                    }}
                />
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
                    <MapPin size={16} />
                </div>
                {isLoading && (
                    <span className="search-spinner absolute right-3 top-1/2 -translate-y-1/2 text-[#6366f1]">
                        <Loader2 size={16} className="animate-spin" />
                    </span>
                )}
            </div>

            {isOpen && (
                <ul className="search-dropdown absolute top-[calc(100%+6px)] left-0 right-0 bg-[#1e1e2e] border border-[#6366f1]/50 rounded-xl mt-0 list-none z-50 shadow-[0_10px_40px_rgba(0,0,0,0.6)] max-h-[280px] overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
                    {results.map((r, i) => (
                        <li
                            key={i}
                            className="search-dropdown-item flex items-start gap-3 p-3 cursor-pointer border-b border-white/5 last:border-0 hover:bg-[#6366f1]/15 transition-colors group"
                            onClick={() => handleSelect(r)}
                        >
                            <MapPin size={16} className="dropdown-pin mt-0.5 text-slate-500 group-hover:text-[#6366f1] group-hover:filter group-hover:drop-shadow-[0_0_4px_var(--accent)] transition-all" />
                            <div>
                                <div className="dropdown-label text-sm text-[#f1f5f9] leading-snug">{r.label}</div>
                                {r.region && (
                                    <div className="dropdown-region text-[11px] text-[#64748b] mt-0.5">{r.region}</div>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
