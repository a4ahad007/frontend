
"use client";

import { useState, useEffect } from "react";
import { customerApi } from "@/lib/api/customers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Loader2, Plus, Save, Users, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface SegmentBuilderProps {
    storeId: string;
    onSaved?: () => void;
}

export function SegmentBuilder({ storeId, onSaved }: SegmentBuilderProps) {
    const [name, setName] = useState("");
    const [filters, setFilters] = useState<Record<string, any>>({});
    const [previewCount, setPreviewCount] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Filter Models
    const [platform, setPlatform] = useState("all");
    const [minSpent, setMinSpent] = useState("");
    const [country, setCountry] = useState("");

    const updatePreview = async () => {
        setLoading(true);
        const currentFilters: any = {};
        if (platform && platform !== "all") currentFilters.platform = [platform];
        if (minSpent) currentFilters.total_spent_min = parseFloat(minSpent);
        if (country) currentFilters.country = [country];

        setFilters(currentFilters); // Update internal state

        try {
            const res = await customerApi.segments.preview({
                filters: currentFilters,
                store_id: storeId
            });
            setPreviewCount(res.count);
        } catch (e) {
            console.error("Preview failed", e);
        } finally {
            setLoading(false);
        }
    };

    // Debounce preview update or button click? Button click is safer for API limits.

    const handleSave = async () => {
        if (!name) return alert("Please name your segment");
        setSaving(true);
        try {
            await customerApi.segments.create({
                name,
                filters,
                store_id: storeId
            });
            setName("");
            // Reset filters?
            if (onSaved) onSaved();
        } catch (e) {
            console.error("Save failed", e);
            alert("Failed to save segment");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Builder Panel */}
            <div className="lg:col-span-2 space-y-6">
                <Card className="bg-slate-900/60 border-white/10 backdrop-blur-xl">
                    <CardHeader>
                        <CardTitle className="text-white font-sora">Define Criteria</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-slate-300">Platform Source</Label>
                                <Select value={platform} onValueChange={setPlatform}>
                                    <SelectTrigger className="bg-black/40 border-white/10">
                                        <SelectValue placeholder="All Platforms" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Platforms</SelectItem>
                                        <SelectItem value="Shopify">Shopify</SelectItem>
                                        <SelectItem value="TikTok">TikTok</SelectItem>
                                        <SelectItem value="Facebook">Facebook</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-300">Country Code (Iso 2)</Label>
                                <Input
                                    placeholder="e.g. US, CA"
                                    className="bg-black/40 border-white/10"
                                    value={country}
                                    onChange={e => setCountry(e.target.value.toUpperCase())}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-300">Minimum Spent (Rs)</Label>
                                <Input
                                    type="number"
                                    placeholder="0.00"
                                    className="bg-black/40 border-white/10"
                                    value={minSpent}
                                    onChange={e => setMinSpent(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="pt-4 flex justify-end">
                            <Button variant="outline" onClick={updatePreview} disabled={loading} className="border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10">
                                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
                                Refresh Preview
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Preview & Save Panel */}
            <div className="space-y-6">
                <Card className="bg-emerald-500/10 border-emerald-500/20 relative overflow-hidden">
                    <div className="absolute -right-10 -top-10 w-40 h-40 bg-emerald-500/20 blur-3xl rounded-full" />
                    <CardContent className="p-8 text-center space-y-2">
                        <p className="text-sm font-medium text-emerald-400 uppercase tracking-widest">Matching Customers</p>
                        <p className="text-5xl font-bold text-white font-sora">
                            {loading ? "..." : (previewCount !== null ? previewCount : "-")}
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-slate-900/60 border-white/10">
                    <CardContent className="p-6 space-y-4">
                        <div className="space-y-2">
                            <Label className="text-slate-300">Segment Name</Label>
                            <Input
                                placeholder="e.g. US High Spenders"
                                className="bg-black/40 border-white/10"
                                value={name}
                                onChange={e => setName(e.target.value)}
                            />
                        </div>
                        <Button onClick={handleSave} disabled={saving || !name} className="w-full bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-900/20">
                            {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Save Segment
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
