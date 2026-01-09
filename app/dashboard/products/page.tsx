'use client';

import { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRequireAuth } from '@/lib/auth';
import {
    Package2,
    Search,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    Filter,
    CheckCircle,
    XCircle,
    Tags,
} from 'lucide-react';

interface Product {
    id: string;
    shopify_product_id: string;
    title: string;
    status: string;
    created_at: string;
    store: { id: string; name: string };
    image_url: string;
    price_range: { min: string; max: string; currency: string };
    total_inventory?: number;
    vendor?: string;
    product_type?: string;
}

interface Pagination {
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
    has_next: boolean;
    has_previous: boolean;
}

interface UserInfo {
    client?: { company_name: string };
}

export default function ProductsPage() {
    const auth = useRequireAuth(false);
    const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
    const [toast, setToast] = useState<{ show: boolean; type: 'success' | 'error'; message: string } | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);

    // API_BASE should NOT have /api suffix since we add it in fetch calls
    const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, '') || 'http://localhost:8000';

    useEffect(() => {
        const token = sessionStorage.getItem('accessToken');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                setUserInfo({ client: payload.company_name ? { company_name: payload.company_name } : undefined });
            } catch { }
        }
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [currentPage, searchQuery, statusFilter]);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const token = sessionStorage.getItem('accessToken');
            const params = new URLSearchParams({ page: currentPage.toString(), page_size: '20' });
            if (searchQuery) params.append('search', searchQuery);
            if (statusFilter && statusFilter !== 'all') params.append('status', statusFilter);

            const response = await fetch(`${API_BASE}/api/products/?${params}`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                setProducts(data.products || []);
                setPagination(data.pagination);
            }
        } catch (err) {
            console.error('Failed to fetch products:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const showToast = (type: 'success' | 'error', message: string) => {
        setToast({ show: true, type, message });
        setTimeout(() => setToast(null), 5000);
    };

    const handleSyncProducts = async () => {
        setIsSyncing(true);
        setToast(null);
        try {
            const token = sessionStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE}/api/store/sync-products/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                showToast('success', `Product sync initiated! Task ID: ${data.task_id?.slice(0, 8) || 'N/A'}. Products will update shortly.`);
                // Refresh products after a short delay
                setTimeout(() => fetchProducts(), 5000);
            } else {
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    const data = await response.json();
                    showToast('error', data.error || 'Failed to sync products');
                } else {
                    showToast('error', `Sync failed with status: ${response.status}. Is Celery running?`);
                }
            }
        } catch (err) {
            console.error('Failed to sync products:', err);
            showToast('error', 'Network error. Please check if the backend server is running.');
        } finally {
            setIsSyncing(false);
        }
    };


    const formatCurrency = (amount: string, currency: string) => {
        if (!amount || amount === '0') return 'N/A';
        return new Intl.NumberFormat('en-PK', { style: 'currency', currency: currency || 'PKR' }).format(parseFloat(amount));
    };

    const getStatusBadge = (status: string) => {
        const statusConfig: Record<string, string> = {
            'active': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
            'draft': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
            'archived': 'bg-slate-500/20 text-slate-400 border-slate-500/30',
        };
        return <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${statusConfig[status] || statusConfig['draft']}`}>{status}</span>;
    };

    if (auth.isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-stone-950">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Toast Notification */}
            {toast && (
                <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-xl backdrop-blur-xl border shadow-2xl animate-in slide-in-from-right-5 duration-300 ${toast.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-red-500/10 border-red-500/30 text-red-300'
                    }`}>
                    {toast.type === 'success' ? (
                        <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                        <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                    )}
                    <p className="text-sm font-medium">{toast.message}</p>
                    <button
                        onClick={() => setToast(null)}
                        className="ml-2 text-slate-400 hover:text-white transition-colors"
                    >
                        ×
                    </button>
                </div>
            )}

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3" style={{ fontFamily: 'Sora, sans-serif' }}>
                        <Tags className="w-8 h-8 text-emerald-400" />
                        Products
                    </h1>
                    <p className="text-slate-400 mt-1">Manage your synced Shopify products.</p>
                </div>
                <button onClick={fetchProducts} className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-emerald-400 rounded-xl text-sm font-medium transition-all border border-white/10 hover:border-emerald-500/30">
                    <RefreshCw className="w-4 h-4" />
                    Refresh
                </button>
            </div>

            {/* Filters */}
            <div className="glass-card rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-4">
                    <Filter className="w-4 h-4 text-emerald-400" />
                    <span className="text-sm font-medium text-slate-300">Filters</span>
                </div>
                <div className="flex flex-wrap gap-4">
                    {/* Search */}
                    <div className="flex-1 min-w-[280px]">
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input
                                type="text"
                                placeholder="Search products by title, vendor, or type..."
                                value={searchQuery}
                                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                                className="w-full bg-black/40 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none transition-all"
                            />
                        </div>
                    </div>

                    {/* Status Filter */}
                    <Select value={statusFilter} onValueChange={(value) => { setStatusFilter(value); setCurrentPage(1); }}>
                        <SelectTrigger className="min-w-[180px] bg-black/40 border-white/10 text-white focus:ring-1 focus:ring-emerald-500/50 rounded-xl h-[46px]">
                            <SelectValue placeholder="All Status" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10 text-slate-200">
                            <SelectItem value="all" className="focus:bg-emerald-500/20 focus:text-emerald-400 cursor-pointer">All Status</SelectItem>
                            <SelectItem value="active" className="focus:bg-emerald-500/20 focus:text-emerald-400 cursor-pointer">Active</SelectItem>
                            <SelectItem value="draft" className="focus:bg-emerald-500/20 focus:text-emerald-400 cursor-pointer">Draft</SelectItem>
                            <SelectItem value="archived" className="focus:bg-emerald-500/20 focus:text-emerald-400 cursor-pointer">Archived</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Products Table */}
            <div className="glass-card rounded-2xl overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
                    </div>
                ) : products.length === 0 ? (
                    <div className="text-center py-20">
                        <Tags className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                        <p className="text-slate-400">No products found.</p>
                        <p className="text-slate-500 text-sm mt-1">Connect your Shopify store to sync products.</p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/10">
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Product</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Inventory</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Vendor</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Type</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {products.map((product) => (
                                        <tr key={product.id} className="hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    {product.image_url ? (
                                                        <div className="w-10 h-10 rounded-lg bg-black/40 border border-white/10 overflow-hidden shrink-0">
                                                            <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
                                                        </div>
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                                                            <Tags className="w-5 h-5 text-emerald-400" />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="text-white font-medium truncate max-w-[200px]" title={product.title}>{product.title}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${product.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                        product.status === 'draft' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                                                            'bg-slate-500/10 text-slate-400 border-slate-500/20'
                                                    }`}>
                                                    {product.status.charAt(0).toUpperCase() + product.status.slice(1)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-slate-300">{product.total_inventory} in stock</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-slate-300">{product.vendor}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-slate-300">{product.product_type || '—'}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-slate-400 text-sm">{new Date(product.created_at).toLocaleDateString()}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {pagination && pagination.total_pages > 1 && (
                            <div className="flex items-center justify-between px-6 py-4 border-t border-white/10">
                                <p className="text-slate-400 text-sm">
                                    Showing {((currentPage - 1) * pagination.page_size) + 1} to {Math.min(currentPage * pagination.page_size, pagination.total)} of {pagination.total} products
                                </p>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={!pagination.has_previous} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors border border-white/10">
                                        <ChevronLeft className="w-5 h-5 text-white" />
                                    </button>
                                    <span className="px-4 py-2 text-white text-sm">Page {currentPage} of {pagination.total_pages}</span>
                                    <button onClick={() => setCurrentPage(p => p + 1)} disabled={!pagination.has_next} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors border border-white/10">
                                        <ChevronRight className="w-5 h-5 text-white" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
