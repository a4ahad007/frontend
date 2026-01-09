
"use client";

import { useState, useEffect } from "react";
import { SegmentList } from "@/components/customers/SegmentList";
import { api } from "@/lib/api";
import { Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function SavedSegmentsPage() {
    const router = useRouter();
    const [storeId, setStoreId] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        // Active store fetch logic
        const fetchStore = async () => {
            try {
                const res = await api.get('/store/status/');
                const data = res as any;
                if (data.stores && data.stores.length > 0) {
                    setStoreId(data.stores[0].id);
                }
            } catch (e) {
                console.error("Failed to fetch store", e);
            }
        };
        fetchStore();
    }, []);

    if (!storeId) return <div className="p-20 text-center"><Loader2 className="animate-spin w-8 h-8 text-emerald-500 mx-auto" /></div>;

    return (
        <div className="container mx-auto py-10 space-y-8 animate-in fade-in">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white font-sora">Segments</h1>
                    <p className="text-slate-400 mt-1">Group customers dynamically for targeted campaigns.</p>
                </div>
                <Button
                    variant="outline"
                    onClick={() => router.push('/dashboard/customers')}
                    className="border-white/10 hover:bg-white/5"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Customers
                </Button>
            </div>

            <div className="space-y-4">
                <h2 className="text-xl font-bold text-white font-sora">Your Segments</h2>
                <SegmentList refreshTrigger={refreshKey} />
            </div>
        </div>
    );
}
