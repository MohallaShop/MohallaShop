import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef, useTransition } from "react";
import { cleanEnglishAddress } from "@/lib/location";
const DEFAULT_POPULAR_AREAS = [
    {
        id: "p-1",
        title: "Mahavirpura",
        fullAddress: "Mahavirpura, Morena, Madhya Pradesh 476001",
        type: "Neighborhood",
    },
    {
        id: "p-2",
        title: "Sadar Bazaar",
        fullAddress: "Main Market, Sadar Bazaar, Morena, Madhya Pradesh 476001",
        type: "Market Area",
    },
    {
        id: "p-3",
        title: "Station Road & Gandhi Colony",
        fullAddress: "Station Road, Gandhi Colony, Morena, Madhya Pradesh 476001",
        type: "Colony",
    },
    {
        id: "p-4",
        title: "Civil Lines & City Center",
        fullAddress: "Civil Lines, Near City Center, Morena, Madhya Pradesh 476001",
        type: "Residential",
    },
    {
        id: "p-5",
        title: "Jiwaji Ganj",
        fullAddress: "Jiwaji Ganj, Morena, Madhya Pradesh 476001",
        type: "Market",
    },
    {
        id: "p-6",
        title: "Nainagarh Road",
        fullAddress: "Nainagarh Road, Morena, Madhya Pradesh 476001",
        type: "Neighborhood",
    },
];
export default function LocationModal({ isOpen, onClose, currentAddress, onSelectAddress, onUseCurrentLocation, isLocating, }) {
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [, startTransition] = useTransition();
    const searchInputRef = useRef(null);
    // Auto-focus input when modal opens so mobile keyboard immediately opens
    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => {
                searchInputRef.current?.focus();
            }, 80);
            return () => clearTimeout(timer);
        }
        else {
            setSearchQuery("");
            setSearchResults([]);
        }
    }, [isOpen]);
    // Prevent background page from scrolling when LocationModal is open
    useEffect(() => {
        if (isOpen) {
            const prevOverflow = document.body.style.overflow;
            const prevTouchAction = document.body.style.touchAction;
            document.body.style.overflow = "hidden";
            document.body.style.touchAction = "none";
            return () => {
                document.body.style.overflow = prevOverflow;
                document.body.style.touchAction = prevTouchAction;
            };
        }
    }, [isOpen]);
    // Handle escape key to close modal
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape")
                onClose();
        };
        if (isOpen) {
            window.addEventListener("keydown", handleKeyDown);
            return () => window.removeEventListener("keydown", handleKeyDown);
        }
    }, [isOpen, onClose]);
    // Real-time debounce search via Nominatim & local database
    useEffect(() => {
        const q = searchQuery.trim();
        if (!q) {
            setSearchResults([]);
            setIsSearching(false);
            return;
        }
        // Instant filter from local curated database
        const localMatches = DEFAULT_POPULAR_AREAS.filter((a) => a.title.toLowerCase().includes(q.toLowerCase()) ||
            a.fullAddress.toLowerCase().includes(q.toLowerCase()));
        setIsSearching(true);
        const controller = new AbortController();
        const timeoutId = setTimeout(async () => {
            try {
                const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&addressdetails=1&countrycodes=in&limit=8&accept-language=en`;
                const res = await fetch(url, {
                    headers: {
                        "Accept-Language": "en-US,en;q=1.0",
                        "User-Agent": "MohallShop-App/1.0",
                    },
                    signal: controller.signal,
                });
                if (res.ok) {
                    const data = (await res.json());
                    const remoteMatches = data.map((item) => {
                        const addr = item.address || {};
                        const rawPrimary = addr.suburb ||
                            addr.neighbourhood ||
                            addr.quarter ||
                            addr.residential ||
                            addr.road ||
                            addr.village ||
                            addr.city ||
                            addr.town ||
                            item.display_name.split(",")[0];
                        const cleanTitle = cleanEnglishAddress(rawPrimary);
                        const cleanFull = cleanEnglishAddress(item.display_name);
                        return {
                            id: `geo-${item.place_id}`,
                            title: cleanTitle || item.display_name.split(",")[0],
                            fullAddress: cleanFull || item.display_name,
                            type: cleanEnglishAddress(addr.city || addr.state || "Location"),
                        };
                    });
                    // Merge without exact duplicates
                    const seen = new Set();
                    const combined = [];
                    for (const item of [...localMatches, ...remoteMatches]) {
                        const key = item.fullAddress.toLowerCase();
                        if (!seen.has(key)) {
                            seen.add(key);
                            combined.push(item);
                        }
                    }
                    startTransition(() => {
                        setSearchResults(combined);
                        setIsSearching(false);
                    });
                }
                else {
                    startTransition(() => {
                        setSearchResults(localMatches);
                        setIsSearching(false);
                    });
                }
            }
            catch (err) {
                if (err?.name !== "AbortError") {
                    startTransition(() => {
                        setSearchResults(localMatches);
                        setIsSearching(false);
                    });
                }
            }
        }, 280);
        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [searchQuery]);
    if (!isOpen)
        return null;
    return (_jsxs("div", { className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center animate-in fade-in duration-200", children: [_jsx("div", { className: "fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity", onClick: onClose }), _jsxs("div", { className: "relative w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh] sm:max-h-[85vh] z-10 animate-in slide-in-from-bottom sm:slide-in-from-bottom-4 duration-250", children: [_jsx("div", { className: "sm:hidden flex justify-center pt-2.5 pb-1", children: _jsx("div", { className: "w-10 h-1 rounded-full bg-[#D5D0EA]" }) }), _jsxs("div", { className: "flex items-center justify-between px-5 pt-3 pb-3 border-b border-[#F0EEFF]", children: [_jsxs("div", { children: [_jsx("h2", { className: "font-display font-black text-[#1A1A2E] text-base sm:text-lg", children: "Select your Location" }), _jsx("p", { className: "text-[11px] text-[#7C6FA0] mt-0.5", children: "Choose location for fast 8\u201315 min MohallShop delivery" })] }), _jsx("button", { type: "button", onClick: onClose, className: "w-8 h-8 rounded-full bg-[#F3F1FF] hover:bg-[#E5E0FA] text-[#1A1A2E] flex items-center justify-center text-sm font-bold transition-colors cursor-pointer", "aria-label": "Close location selector", children: "\u2715" })] }), _jsx("div", { className: "p-4 sm:p-5 pb-3", children: _jsxs("div", { className: "relative flex items-center", children: [_jsx("span", { className: "absolute left-3.5 text-[#5B21F5] text-base font-bold pointer-events-none", children: "\u2315" }), _jsx("input", { ref: searchInputRef, type: "text", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), placeholder: "Search delivery location, area, colony...", className: "w-full pl-9 pr-10 py-3 bg-[#F8F7FF] hover:bg-[#F3F0FF] focus:bg-white rounded-2xl text-xs sm:text-sm text-[#1A1A2E] placeholder:text-[#8D84AA] border border-[#E4E0F5] focus:border-[#5B21F5] focus:outline-none focus:ring-3 focus:ring-[#5B21F5]/15 transition-all" }), searchQuery ? (_jsx("button", { type: "button", onClick: () => {
                                        setSearchQuery("");
                                        searchInputRef.current?.focus();
                                    }, className: "absolute right-3.5 text-xs text-[#7C6FA0] hover:text-[#1A1A2E] w-5 h-5 flex items-center justify-center rounded-full bg-white/80 transition-colors", title: "Clear", children: "\u2715" })) : null] }) }), _jsx("div", { className: "px-4 sm:px-5 pb-3", children: _jsxs("button", { type: "button", onClick: onUseCurrentLocation, disabled: isLocating, className: `w-full flex items-center gap-3.5 p-3.5 rounded-2xl border transition-all text-left cursor-pointer group shadow-2xs ${isLocating
                                ? "border-[#16A34A] bg-[#F0FDF4] animate-pulse"
                                : "border-[#D1FAE5] bg-[#F0FDF4] hover:bg-[#DCFCE7] hover:border-[#16A34A]/50"}`, children: [_jsx("div", { className: "w-9 h-9 rounded-xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center text-lg font-bold flex-shrink-0 group-hover:scale-105 transition-transform", children: isLocating ? (_jsx("span", { className: "w-4 h-4 border-2 border-[#16A34A] border-t-transparent rounded-full animate-spin" })) : ("⌖") }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsxs("div", { className: "font-bold text-xs sm:text-sm text-[#15803D] flex items-center gap-1.5", children: [_jsx("span", { children: isLocating ? "Detecting GPS coordinates..." : "Use current location" }), !isLocating && (_jsx("span", { className: "text-[10px] font-semibold px-2 py-0.2 rounded-full bg-white text-[#16A34A] border border-[#16A34A]/20", children: "GPS Live" }))] }), _jsx("div", { className: "text-[10px] sm:text-[11px] text-[#166534] font-medium mt-0.5 truncate", children: isLocating
                                                ? "Asking device permission & reverse geocoding address..."
                                                : "Enable device location for precise street delivery address" })] }), _jsx("span", { className: "text-[#16A34A] text-sm font-bold group-hover:translate-x-0.5 transition-transform", children: "\u203A" })] }) }), _jsx("div", { className: "flex-1 overflow-y-auto overscroll-contain touch-pan-y px-4 sm:px-5 pb-5 divide-y divide-[#F0EEFF]", children: searchQuery.trim() ? (_jsxs("div", { children: [_jsxs("div", { className: "text-[10px] sm:text-[11px] font-bold text-[#7C6FA0] uppercase tracking-wider py-2 flex items-center justify-between", children: [_jsx("span", { children: "Matching Locations" }), isSearching && (_jsx("span", { className: "text-[10px] text-[#5B21F5] animate-pulse normal-case font-medium", children: "Searching..." }))] }), searchResults.length > 0 ? (_jsx("div", { className: "space-y-1 pt-1", children: searchResults.map((item) => {
                                        const isSelected = currentAddress &&
                                            currentAddress.toLowerCase().includes(item.title.toLowerCase());
                                        return (_jsxs("button", { type: "button", onClick: () => {
                                                onSelectAddress(item.fullAddress);
                                                onClose();
                                            }, className: `w-full text-left p-3 rounded-2xl flex items-start transition-all cursor-pointer group ...`, children: [_jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("div", { className: "font-bold text-xs sm:text-sm text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors truncate", children: item.title }), _jsx("div", { className: "text-[11px] text-[#7C6FA0] line-clamp-2 mt-0.5 leading-snug", children: item.fullAddress })] }), isSelected && (_jsx("span", { className: "text-xs font-black text-[#5B21F5] bg-white px-2 py-0.5 rounded-full border border-[#5B21F5]/30", children: "\u2713" }))] }, item.id));
                                    }) })) : !isSearching ? (_jsxs("div", { className: "py-8 text-center text-[#7C6FA0] space-y-2", children: [_jsx("div", { className: "text-3xl", children: "\uD83D\uDD0D" }), _jsxs("div", { className: "text-xs font-bold text-[#1A1A2E]", children: ["No locations found for \"", searchQuery, "\""] }), _jsx("p", { className: "text-[11px] max-w-xs mx-auto", children: "Try typing your colony, mohalla, road or landmark name." }), _jsxs("button", { type: "button", onClick: () => {
                                                onSelectAddress(searchQuery.trim());
                                                onClose();
                                            }, className: "mt-2 text-xs font-bold text-[#5B21F5] hover:underline", children: ["Deliver to \"", searchQuery.trim(), "\" directly \u2192"] })] })) : null] })) : (
                        /* Default: Recent / Popular Neighborhoods */
                        _jsxs("div", { children: [_jsx("div", { className: "text-[10px] sm:text-[11px] font-bold text-[#7C6FA0] uppercase tracking-wider py-2", children: "Popular & Saved Delivery Areas" }), _jsx("div", { className: "space-y-1 pt-1", children: DEFAULT_POPULAR_AREAS.map((item) => {
                                        const isSelected = currentAddress &&
                                            currentAddress.toLowerCase().includes(item.title.toLowerCase());
                                        return (_jsxs("button", { type: "button", onClick: () => {
                                                onSelectAddress(item.fullAddress);
                                                onClose();
                                            }, className: `w-full text-left p-3 rounded-2xl flex items-start gap-3 transition-all cursor-pointer group ${isSelected
                                                ? "bg-[#F0EEFF] border border-[#5B21F5]/40 text-[#5B21F5]"
                                                : "hover:bg-[#F8F7FF] text-[#1A1A2E]"}`, children: [_jsx("span", { className: "text-base flex-shrink-0 mt-0.5 text-[#5B21F5]", children: "\uD83D\uDCCD" }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "font-bold text-xs sm:text-sm text-[#1A1A2E] group-hover:text-[#5B21F5] transition-colors", children: item.title }), item.type && (_jsx("span", { className: "text-[9px] font-semibold px-1.5 py-0.2 rounded-md bg-[#F0EEFF] text-[#5B21F5]", children: item.type }))] }), _jsx("div", { className: "text-[11px] text-[#7C6FA0] truncate mt-0.5", children: item.fullAddress })] }), isSelected ? (_jsx("span", { className: "text-xs font-black text-[#5B21F5] bg-white px-2 py-0.5 rounded-full border border-[#5B21F5]/30", children: "\u2713" })) : (_jsx("span", { className: "text-xs text-[#C3BBDC] group-hover:text-[#5B21F5] group-hover:translate-x-0.5 transition-all", children: "\u203A" }))] }, item.id));
                                    }) })] })) })] })] }));
}
