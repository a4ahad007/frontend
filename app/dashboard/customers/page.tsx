"use client";

import { useEffect, useState, useMemo } from "react";
import { CustomerFilterBar } from "@/components/customers/CustomerFilters";
import { CustomerTable } from "@/components/customers/CustomerTable";
import { CustomerStats } from "@/components/customers/CustomerStats";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Users, FolderOpen, X, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { customerApi, Customer, CustomerFilters } from "@/lib/api/customers";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function CustomersPage() {
    const router = useRouter();
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState<CustomerFilters>({});

    // Segment Creation Modal
    const [isSegmentModalOpen, setIsSegmentModalOpen] = useState(false);
    const [segmentName, setSegmentName] = useState("");
    const [isSavingSegment, setIsSavingSegment] = useState(false);

    // For getting store_id (from first customer or a config)
    const [storeId, setStoreId] = useState<string | null>(null);

    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const res = await customerApi.list(filters);
            const data = res as any;
            if (Array.isArray(data)) {
                setCustomers(data);
                if (data.length > 0 && !storeId) {
                    // Assuming store info might be needed; for now we'll get it from another source
                }
            } else if (data.results) {
                setCustomers(data.results);
            }
        } catch (error) {
            console.error("Failed to load customers", error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch store_id on mount (we need this for creating segments)
    useEffect(() => {
        const fetchStoreId = async () => {
            try {
                // Fetch store status from API - use the correct endpoint
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/store/status/`, {
                    headers: { 'Authorization': `Bearer ${sessionStorage.getItem('accessToken')}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    // The response has a 'stores' array with each store having an 'id'
                    if (data.stores && data.stores.length > 0) {
                        setStoreId(data.stores[0].id);
                    }
                } else {
                    console.error('Store status API returned:', res.status);
                }
            } catch (e) {
                console.error('Failed to fetch store', e);
            }
        };
        fetchStoreId();
    }, []);

    useEffect(() => {
        fetchCustomers();
    }, [filters]);

    // Calculate stats
    const stats = useMemo(() => {
        const totalRevenue = customers.reduce((sum, c) => sum + parseFloat(c.total_spent || '0'), 0);
        const totalOrders = customers.reduce((sum, c) => sum + (c.total_orders || 0), 0);
        const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
        const platforms = new Set(customers.map(c => c.platform)).size;
        return { total: customers.length, platforms, totalRevenue, avgOrderValue };
    }, [customers]);

    const handleCreateSegment = () => {
        setSegmentName("");
        setIsSegmentModalOpen(true);
    };

    const handleSaveSegment = async () => {
        if (!segmentName.trim()) {
            toast.error("Please enter a segment name");
            return;
        }
        if (!storeId) {
            toast.error("No store found. Please connect a store first.");
            return;
        }

        setIsSavingSegment(true);
        try {
            // Transform filters to match backend expectations
            const segmentFilters: Record<string, any> = {};

            // Platform should be an array
            if (filters.platform && filters.platform.length > 0) {
                segmentFilters.platform = filters.platform;
            }
            // Country should be an array
            if (filters.country) {
                segmentFilters.country = [filters.country];
            }
            // City filter
            if (filters.city) {
                segmentFilters.city = filters.city;
            }
            // Numeric filters
            if (filters.total_spent_min !== undefined) {
                segmentFilters.total_spent_min = filters.total_spent_min;
            }
            if (filters.total_spent_max !== undefined) {
                segmentFilters.total_spent_max = filters.total_spent_max;
            }
            if (filters.total_orders_min !== undefined) {
                segmentFilters.total_orders_min = filters.total_orders_min;
            }
            if (filters.total_orders_max !== undefined) {
                segmentFilters.total_orders_max = filters.total_orders_max;
            }
            // Data Quality filters
            if (filters.has_phone !== undefined) {
                segmentFilters.has_phone = filters.has_phone;
            }
            if (filters.phone_verified !== undefined) {
                segmentFilters.phone_verified = filters.phone_verified;
            }

            await customerApi.segments.create({
                name: segmentName.trim(),
                filters: segmentFilters,
                store_id: storeId
            });
            toast.success(`Segment "${segmentName}" created with ${customers.length} customers`);
            setIsSegmentModalOpen(false);
            setSegmentName("");
        } catch (err: any) {
            toast.error(err.message || "Failed to create segment");
        } finally {
            setIsSavingSegment(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white font-sora">Customers</h1>
                    <p className="text-slate-400 mt-1">Manage and segment your customers across all platforms.</p>
                </div>
                <div className="flex gap-3">
                    <Button
                        variant="outline"
                        className="border-white/10 hover:bg-white/5 text-slate-300 hover:text-white"
                        onClick={() => router.push('/dashboard/customers/import')}
                    >
                        <Upload className="w-4 h-4 mr-2" />
                        Import CSV
                    </Button>
                    <Button
                        variant="outline"
                        className="border-blue-500/30 text-blue-400 hover:bg-blue-500/10 hover:text-blue-300"
                        onClick={() => router.push('/dashboard/customers/segments')}
                    >
                        <FolderOpen className="w-4 h-4 mr-2" />
                        View Segments
                    </Button>
                    <Button
                        className="bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-all duration-300"
                        onClick={handleCreateSegment}
                    >
                        <Users className="w-4 h-4 mr-2" />
                        Create Segment
                    </Button>
                </div>
            </div>

            {/* Stats - Now with calculated values */}
            <CustomerStats
                total={stats.total}
                platforms={stats.platforms}
                totalRevenue={stats.totalRevenue}
                avgOrderValue={stats.avgOrderValue}
            />

            {/* Filters */}
            <div className="relative">
                <div className="absolute inset-0 bg-emerald-500/5 blur-3xl -z-10 rounded-full opacity-20" />
                <CustomerFilterBar
                    onFilterChange={setFilters}
                    onCreateSegment={handleCreateSegment}
                    customerCount={customers.length}
                />
            </div>

            {/* Customer Table */}
            <div className="relative">
                <CustomerTable customers={customers} loading={loading} />
            </div>

            {/* Segment Creation Modal */}
            <Dialog open={isSegmentModalOpen} onOpenChange={setIsSegmentModalOpen}>
                <DialogContent className="bg-slate-900 border-white/10 text-slate-200 sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold text-white font-sora flex items-center gap-2">
                            <Users className="w-5 h-5 text-emerald-400" />
                            Create New Segment
                        </DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Save the current filtered customers ({customers.length}) as a reusable segment.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-4 space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="segment-name" className="text-slate-300">Segment Name</Label>
                            <Input
                                id="segment-name"
                                placeholder="e.g., High-Value Lahore Customers"
                                value={segmentName}
                                onChange={(e) => setSegmentName(e.target.value)}
                                className="bg-black/40 border-white/10 text-white placeholder:text-slate-500 focus:border-emerald-500/50"
                                onKeyDown={(e) => e.key === 'Enter' && handleSaveSegment()}
                            />
                        </div>

                        {/* Active Filter Summary */}
                        <div className="p-3 rounded-lg bg-white/5 border border-white/5 space-y-1">
                            <p className="text-xs font-medium text-slate-400">Active Filters:</p>
                            <div className="flex flex-wrap gap-1.5">
                                {filters.platform?.map(p => (
                                    <span key={p} className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">{p}</span>
                                ))}
                                {filters.city && <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">City: {filters.city}</span>}
                                {filters.country && <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">Country: {filters.country}</span>}
                                {filters.total_spent_min && <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">Min Spent: Rs {filters.total_spent_min}</span>}
                                {filters.total_orders_min && <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">Min Orders: {filters.total_orders_min}</span>}
                                {!Object.values(filters).some(v => v) && <span className="text-xs text-slate-500">No filters applied (all customers)</span>}
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            variant="ghost"
                            onClick={() => setIsSegmentModalOpen(false)}
                            className="text-slate-400 hover:text-white hover:bg-white/5"
                        >
                            <X className="w-4 h-4 mr-2" />
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSaveSegment}
                            disabled={isSavingSegment}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {isSavingSegment ? 'Saving...' : 'Save Segment'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
