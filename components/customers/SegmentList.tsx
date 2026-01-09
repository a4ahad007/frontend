
"use client";

import { useEffect, useState } from "react";
import { customerApi, CustomerSegment } from "@/lib/api/customers";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Users, Trash2, AlertTriangle, Download } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export function SegmentList({ refreshTrigger }: { refreshTrigger: number }) {
    const [segments, setSegments] = useState<CustomerSegment[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [segmentToDelete, setSegmentToDelete] = useState<CustomerSegment | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [exportingId, setExportingId] = useState<string | null>(null);

    const fetchSegments = async () => {
        setLoading(true);
        try {
            const res = await customerApi.segments.list();
            const data = res as any;
            setSegments(Array.isArray(data) ? data : data.results || []);
        } catch (e) {
            console.error("Failed to fetch segments", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSegments();
    }, [refreshTrigger]);

    const openDeleteDialog = (segment: CustomerSegment) => {
        setSegmentToDelete(segment);
        setDeleteDialogOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!segmentToDelete) return;

        setIsDeleting(true);
        try {
            await customerApi.segments.delete(segmentToDelete.id);
            toast.success(`Segment "${segmentToDelete.name}" deleted successfully`);
            setDeleteDialogOpen(false);
            setSegmentToDelete(null);
            fetchSegments();
        } catch (e) {
            toast.error("Failed to delete segment");
        } finally {
            setIsDeleting(false);
        }
    };

    const handleExport = async (segment: CustomerSegment) => {
        setExportingId(segment.id);
        try {
            const blob = await customerApi.segments.export(segment.id);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `segment_export_${segment.name.toLowerCase().replace(/ /g, '_')}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            toast.success("Export downloaded successfully");
        } catch (e) {
            console.error(e);
            toast.error("Failed to export segment");
        } finally {
            setExportingId(null);
        }
    };

    if (loading) return <div className="text-slate-400 py-10">Loading segments...</div>;
    if (segments.length === 0) return <div className="text-slate-400 py-10">No segments created yet.</div>;

    return (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {segments.map(segment => (
                    <Card key={segment.id} className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors group">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-lg font-bold text-white truncate">{segment.name}</CardTitle>
                            <Users className="w-4 h-4 text-emerald-500" />
                        </CardHeader>
                        <CardContent>
                            <p className="text-3xl font-bold text-slate-200">{segment.customer_count}</p>
                            <p className="text-xs text-slate-400 mt-1">Customers</p>

                            <div className="mt-4 flex flex-wrap gap-2">
                                {/* Display filter badges with values */}
                                {segment.filters.platform && Array.isArray(segment.filters.platform) && segment.filters.platform.map((p: string) => (
                                    <span key={`platform-${p}`} className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/30 text-[10px] text-emerald-400 uppercase">
                                        {p}
                                    </span>
                                ))}
                                {segment.filters.country && Array.isArray(segment.filters.country) && segment.filters.country.map((c: string) => (
                                    <span key={`country-${c}`} className="px-2 py-0.5 rounded-md bg-blue-500/20 border border-blue-500/30 text-[10px] text-blue-400 uppercase">
                                        {c}
                                    </span>
                                ))}
                                {segment.filters.city && (
                                    <span className="px-2 py-0.5 rounded-md bg-teal-500/20 border border-teal-500/30 text-[10px] text-teal-400">
                                        City: {segment.filters.city}
                                    </span>
                                )}
                                {segment.filters.total_spent_min !== undefined && (
                                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/30 text-[10px] text-amber-400">
                                        ≥ Rs {segment.filters.total_spent_min.toLocaleString()}
                                    </span>
                                )}
                                {segment.filters.total_spent_max !== undefined && (
                                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/30 text-[10px] text-amber-400">
                                        ≤ Rs {segment.filters.total_spent_max.toLocaleString()}
                                    </span>
                                )}
                                {segment.filters.total_orders_min !== undefined && (
                                    <span className="px-2 py-0.5 rounded-md bg-purple-500/20 border border-purple-500/30 text-[10px] text-purple-400">
                                        ≥ {segment.filters.total_orders_min} orders
                                    </span>
                                )}
                                {segment.filters.total_orders_max !== undefined && (
                                    <span className="px-2 py-0.5 rounded-md bg-purple-500/20 border border-purple-500/30 text-[10px] text-purple-400">
                                        ≤ {segment.filters.total_orders_max} orders
                                    </span>
                                )}
                                {/* Data Quality Filters */}
                                {segment.filters.has_phone === true && (
                                    <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-500/30 text-[10px] text-cyan-400">
                                        📞 Has Phone
                                    </span>
                                )}
                                {segment.filters.has_phone === false && (
                                    <span className="px-2 py-0.5 rounded-md bg-red-500/20 border border-red-500/30 text-[10px] text-red-400">
                                        📵 Missing Phone
                                    </span>
                                )}
                                {segment.filters.phone_verified === true && (
                                    <span className="px-2 py-0.5 rounded-md bg-green-500/20 border border-green-500/30 text-[10px] text-green-400">
                                        ✓ Verified
                                    </span>
                                )}
                                {Object.keys(segment.filters).length === 0 && (
                                    <span className="px-2 py-0.5 rounded-md bg-slate-500/20 border border-slate-500/30 text-[10px] text-slate-400">
                                        All Customers
                                    </span>
                                )}
                            </div>
                        </CardContent>
                        <CardFooter className="flex justify-between pt-0">
                            <span className="text-xs text-slate-500">{format(new Date(segment.created_at), 'MMM d')}</span>
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleExport(segment)}
                                    disabled={exportingId === segment.id}
                                    className="text-emerald-500 hover:text-emerald-400 h-8 px-2"
                                    title="Export CSV"
                                >
                                    {exportingId === segment.id ? (
                                        <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        <Download className="w-4 h-4" />
                                    )}
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => openDeleteDialog(segment)}
                                    className="text-slate-500 hover:text-red-400 h-8 px-2"
                                    title="Delete Segment"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </CardFooter>
                    </Card>
                ))}
            </div>

            {/* Delete Confirmation Dialog - Emerald Glass Style */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 rounded-full bg-red-500/10 border border-red-500/20">
                                <AlertTriangle className="w-5 h-5 text-red-400" />
                            </div>
                            <AlertDialogTitle className="text-xl font-bold font-sora">
                                Delete Segment
                            </AlertDialogTitle>
                        </div>
                        <AlertDialogDescription className="text-slate-400 leading-relaxed">
                            Are you sure you want to delete <span className="text-white font-medium">"{segmentToDelete?.name}"</span>?
                            <br />
                            <span className="text-slate-500 text-xs mt-2 block">
                                This action cannot be undone. The segment will be permanently removed.
                            </span>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="mt-4 gap-3">
                        <AlertDialogCancel disabled={isDeleting}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleConfirmDelete}
                            disabled={isDeleting}
                            className="bg-red-500 hover:bg-red-600 text-white shadow-[0_0_20px_rgba(239,68,68,0.3)]"
                        >
                            {isDeleting ? (
                                <>
                                    <span className="animate-spin mr-2">⏳</span>
                                    Deleting...
                                </>
                            ) : (
                                <>
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete Segment
                                </>
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
