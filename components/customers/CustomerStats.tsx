
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Users, ShoppingBag, Banknote, Activity } from "lucide-react";

interface CustomerStatsProps {
    total: number;
    platforms: number;
    totalRevenue?: number;
    avgOrderValue?: number;
}

export function CustomerStats({ total, platforms, totalRevenue = 0, avgOrderValue = 0 }: CustomerStatsProps) {
    const formatRs = (value: number) => {
        return `Rs ${value.toLocaleString('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="bg-slate-900/60 border-white/10 backdrop-blur-xl hover:bg-slate-800/60 transition-colors">
                <CardContent className="p-6 flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-slate-400">Total Customers</p>
                        <p className="text-2xl font-bold text-white font-sora">{total}</p>
                    </div>
                    <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                        <Users className="w-5 h-5 text-emerald-500" />
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-slate-900/60 border-white/10 backdrop-blur-xl hover:bg-slate-800/60 transition-colors">
                <CardContent className="p-6 flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-slate-400">Active Platforms</p>
                        <p className="text-2xl font-bold text-white font-sora">{platforms}</p>
                    </div>
                    <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                        <Activity className="w-5 h-5 text-blue-500" />
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-slate-900/60 border-white/10 backdrop-blur-xl hover:bg-slate-800/60 transition-colors">
                <CardContent className="p-6 flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-slate-400">Total Revenue</p>
                        <p className="text-2xl font-bold text-white font-sora">{formatRs(totalRevenue)}</p>
                    </div>
                    <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20">
                        <Banknote className="w-5 h-5 text-amber-500" />
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-slate-900/60 border-white/10 backdrop-blur-xl hover:bg-slate-800/60 transition-colors">
                <CardContent className="p-6 flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-slate-400">Avg. Order Value</p>
                        <p className="text-2xl font-bold text-white font-sora">{formatRs(avgOrderValue)}</p>
                    </div>
                    <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20">
                        <ShoppingBag className="w-5 h-5 text-purple-500" />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
