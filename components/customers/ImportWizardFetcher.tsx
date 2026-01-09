
"use client";

import { useEffect, useState } from "react";
import { ImportWizard } from "./ImportWizard";
import { api } from "@/lib/api";
import { Loader2 } from "lucide-react";

export function ImportWizardFetcher() {
    const [storeId, setStoreId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch the active store for the user
        // Using existing backend endpoint /store/status/ or similar to get connected stores
        const fetchStore = async () => {
            try {
                const res = await api.get('/store/status/');
                // API returns list of stores or status. 
                // Based on store_views.py: StoreStatusView returns dict with 'stores' list
                const data = res as any;
                if (data.stores && data.stores.length > 0) {
                    setStoreId(data.stores[0].id);
                }
            } catch (e) {
                console.error("Failed to fetch store", e);
            } finally {
                setLoading(false);
            }
        };
        fetchStore();
    }, []);

    if (loading) return <div className="flex justify-center p-20"><Loader2 className="w-8 h-8 text-emerald-500 animate-spin" /></div>;

    if (!storeId) return <div className="text-center p-20 text-slate-400">No active store found. Please connect Shopify first.</div>;

    return <ImportWizard storeId={storeId} />;
}
