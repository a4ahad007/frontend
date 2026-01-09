"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X, Filter, ChevronDown, ChevronUp, Save, Phone, PhoneOff, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import { CustomerFilters as FilterType } from "@/lib/api/customers";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface CustomerFilterBarProps {
    onFilterChange: (filters: FilterType) => void;
    onCreateSegment?: () => void;
    baseFilters?: FilterType;
    customerCount?: number;
}

const PLATFORMS = ['Shopify', 'TikTok', 'Facebook', 'Instagram', 'Manual'];

const PLATFORM_STYLES: Record<string, string> = {
    Shopify: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/30",
    TikTok: "bg-pink-500/20 text-pink-400 border-pink-500/30 hover:bg-pink-500/30",
    Facebook: "bg-blue-500/20 text-blue-400 border-blue-500/30 hover:bg-blue-500/30",
    Instagram: "bg-purple-500/20 text-purple-400 border-purple-500/30 hover:bg-purple-500/30",
    Manual: "bg-slate-500/20 text-slate-400 border-slate-500/30 hover:bg-slate-500/30",
};

// Custom Toggle Button Component for Data Quality Filters
function DataQualityToggle({
    active,
    onClick,
    icon: Icon,
    label,
    description,
    activeColor = "emerald",
    inactiveLabel
}: {
    active: boolean | undefined;
    onClick: () => void;
    icon: React.ElementType;
    label: string;
    description?: string;
    activeColor?: "emerald" | "red" | "amber";
    inactiveLabel?: string;
}) {
    const colorClasses = {
        emerald: "bg-emerald-500/20 border-emerald-500/40 text-emerald-400 shadow-emerald-500/20",
        red: "bg-red-500/20 border-red-500/40 text-red-400 shadow-red-500/20",
        amber: "bg-amber-500/20 border-amber-500/40 text-amber-400 shadow-amber-500/20",
    };

    const isActive = active === true;
    const isInactive = active === false;

    return (
        <button
            onClick={onClick}
            className={cn(
                "group relative flex items-center gap-3 p-4 rounded-xl border transition-all duration-200",
                "hover:scale-[1.02] active:scale-[0.98]",
                isActive
                    ? cn(colorClasses[activeColor], "shadow-lg")
                    : isInactive
                        ? "bg-red-500/10 border-red-500/30 text-red-400/80"
                        : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:border-white/15"
            )}
        >
            <div className={cn(
                "flex items-center justify-center w-10 h-10 rounded-lg transition-colors",
                isActive ? "bg-white/10" : isInactive ? "bg-red-500/10" : "bg-white/5 group-hover:bg-white/10"
            )}>
                <Icon className="w-5 h-5" />
            </div>
            <div className="text-left">
                <p className="font-medium text-sm">
                    {isInactive && inactiveLabel ? inactiveLabel : label}
                </p>
                {description && (
                    <p className="text-xs text-slate-500 mt-0.5">{description}</p>
                )}
            </div>
            {/* Status Indicator */}
            <div className={cn(
                "absolute top-2 right-2 w-2 h-2 rounded-full transition-all",
                isActive ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]"
                    : isInactive ? "bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.6)]"
                        : "bg-slate-600"
            )} />
        </button>
    );
}

export function CustomerFilterBar({ onFilterChange, onCreateSegment, baseFilters = {}, customerCount }: CustomerFilterBarProps) {
    const [query, setQuery] = useState(baseFilters.name || "");
    const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(baseFilters.platform || []);
    const [city, setCity] = useState(baseFilters.city || "");
    const [country, setCountry] = useState(baseFilters.country || "");
    const [minSpent, setMinSpent] = useState<string>(baseFilters.total_spent_min?.toString() || "");
    const [minOrders, setMinOrders] = useState<string>(baseFilters.total_orders_min?.toString() || "");
    const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

    // Data Quality Filters - tristate: undefined (off), true (filter for), false (filter against)
    const [hasPhone, setHasPhone] = useState<boolean | undefined>(baseFilters.has_phone);
    const [phoneVerified, setPhoneVerified] = useState<boolean | undefined>(baseFilters.phone_verified);

    const togglePlatform = (platform: string) => {
        setSelectedPlatforms(prev =>
            prev.includes(platform)
                ? prev.filter(p => p !== platform)
                : [...prev, platform]
        );
    };

    const cycleHasPhone = () => {
        // Cycle: undefined -> true (has phone) -> false (missing phone) -> undefined
        if (hasPhone === undefined) setHasPhone(true);
        else if (hasPhone === true) setHasPhone(false);
        else setHasPhone(undefined);
    };

    const cyclePhoneVerified = () => {
        // Cycle: undefined -> true (verified) -> undefined
        if (phoneVerified === undefined) setPhoneVerified(true);
        else setPhoneVerified(undefined);
    };

    const applyFilters = () => {
        const filters: FilterType = {};
        if (query) filters.name = query;
        if (selectedPlatforms.length > 0) filters.platform = selectedPlatforms;
        if (city) filters.city = city;
        if (country) filters.country = country;
        if (minSpent) filters.total_spent_min = parseFloat(minSpent);
        if (minOrders) filters.total_orders_min = parseInt(minOrders, 10);
        if (hasPhone !== undefined) filters.has_phone = hasPhone;
        if (phoneVerified !== undefined) filters.phone_verified = phoneVerified;
        onFilterChange(filters);
    };

    const handleReset = () => {
        setQuery("");
        setSelectedPlatforms([]);
        setCity("");
        setCountry("");
        setMinSpent("");
        setMinOrders("");
        setHasPhone(undefined);
        setPhoneVerified(undefined);
        onFilterChange({});
    };

    const hasActiveFilters = query || selectedPlatforms.length > 0 || city || country || minSpent || minOrders || hasPhone !== undefined || phoneVerified !== undefined;
    const activeFilterCount = [
        query,
        selectedPlatforms.length > 0,
        city,
        country,
        minSpent,
        minOrders,
        hasPhone !== undefined,
        phoneVerified !== undefined
    ].filter(Boolean).length;

    return (
        <div className={cn(
            "flex flex-col gap-4 p-5 rounded-2xl border mb-6",
            "bg-slate-900/70 border-white/10 shadow-xl backdrop-blur-xl"
        )}>
            {/* Top Row: Search + Platform Badges */}
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
                <div className="relative flex-1 w-full lg:max-w-md">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Search by name..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="pl-9 bg-black/40 border-white/10 text-white placeholder:text-slate-500 focus:ring-emerald-500/50 focus:border-emerald-500/50"
                        onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                    />
                </div>

                {/* Platform Multi-Select Badges */}
                <div className="flex flex-wrap gap-2">
                    {PLATFORMS.map((platform) => (
                        <Badge
                            key={platform}
                            variant="outline"
                            onClick={() => togglePlatform(platform)}
                            className={cn(
                                "cursor-pointer transition-all border px-3 py-1.5 text-xs font-medium",
                                selectedPlatforms.includes(platform)
                                    ? PLATFORM_STYLES[platform]
                                    : "bg-white/5 text-slate-400 border-white/10 hover:bg-white/10"
                            )}
                        >
                            {platform}
                        </Badge>
                    ))}
                </div>
            </div>

            {/* Advanced Filters Toggle */}
            <button
                onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
                className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors self-start group"
            >
                <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-white/5 group-hover:bg-white/10 transition-colors">
                    <Filter className="w-3.5 h-3.5" />
                </div>
                <span>Advanced Filters</span>
                {activeFilterCount > 2 && (
                    <Badge variant="outline" className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px] px-1.5 py-0">
                        {activeFilterCount}
                    </Badge>
                )}
                {isAdvancedOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {/* Advanced Filters Panel */}
            {isAdvancedOpen && (
                <div className="space-y-6 pt-4 border-t border-white/5 animate-in fade-in slide-in-from-top-2 duration-200">

                    {/* Location & Value Filters */}
                    <div>
                        <h4 className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-3 flex items-center gap-2">
                            <Sparkles className="w-3.5 h-3.5" />
                            Location & Value
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs text-slate-400 font-medium">City</label>
                                <Input
                                    placeholder="e.g., Lahore"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    className="bg-black/40 border-white/10 text-white placeholder:text-slate-500 h-9 text-sm"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs text-slate-400 font-medium">Country</label>
                                <Input
                                    placeholder="e.g., Pakistan"
                                    value={country}
                                    onChange={(e) => setCountry(e.target.value)}
                                    className="bg-black/40 border-white/10 text-white placeholder:text-slate-500 h-9 text-sm"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs text-slate-400 font-medium">Min. Spent (Rs)</label>
                                <Input
                                    type="number"
                                    placeholder="0"
                                    value={minSpent}
                                    onChange={(e) => setMinSpent(e.target.value)}
                                    className="bg-black/40 border-white/10 text-white placeholder:text-slate-500 h-9 text-sm"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs text-slate-400 font-medium">Min. Orders</label>
                                <Input
                                    type="number"
                                    placeholder="0"
                                    value={minOrders}
                                    onChange={(e) => setMinOrders(e.target.value)}
                                    className="bg-black/40 border-white/10 text-white placeholder:text-slate-500 h-9 text-sm"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Data Quality Filters Section */}
                    <div>
                        <h4 className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-3 flex items-center gap-2">
                            <Phone className="w-3.5 h-3.5" />
                            Data Quality
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <DataQualityToggle
                                active={hasPhone}
                                onClick={cycleHasPhone}
                                icon={hasPhone === false ? PhoneOff : Phone}
                                label="Has Phone Number"
                                inactiveLabel="Missing Phone"
                                description={
                                    hasPhone === true ? "Showing customers with phone" :
                                        hasPhone === false ? "Showing customers without phone" :
                                            "Click to filter by phone presence"
                                }
                                activeColor="emerald"
                            />
                            <DataQualityToggle
                                active={phoneVerified}
                                onClick={cyclePhoneVerified}
                                icon={phoneVerified ? CheckCircle2 : AlertCircle}
                                label="Verified Numbers"
                                description={
                                    phoneVerified === true ? "Showing valid phone formats only" :
                                        "Click to show only verified numbers"
                                }
                                activeColor="emerald"
                            />
                        </div>
                        <p className="text-[11px] text-slate-500 mt-3 flex items-center gap-1.5">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                            Active
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-400 ml-2"></span>
                            Inverted
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-slate-600 ml-2"></span>
                            Off
                        </p>
                    </div>
                </div>
            )}

            {/* Action Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/5">
                <div className="flex items-center gap-3">
                    <Button
                        onClick={applyFilters}
                        className="bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_0_15px_rgba(16,185,129,0.25)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)] transition-all"
                    >
                        <Filter className="w-4 h-4 mr-2" />
                        Apply Filters
                    </Button>
                    {hasActiveFilters && (
                        <Button variant="ghost" onClick={handleReset} className="text-slate-400 hover:text-white hover:bg-red-500/10">
                            <X className="w-4 h-4 mr-2" />
                            Clear
                        </Button>
                    )}
                </div>

                {/* Create Segment from Search */}
                {customerCount !== undefined && customerCount > 0 && onCreateSegment && (
                    <Button
                        variant="outline"
                        onClick={onCreateSegment}
                        className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300"
                    >
                        <Save className="w-4 h-4 mr-2" />
                        Save as Segment ({customerCount})
                    </Button>
                )}
            </div>
        </div>
    );
}
