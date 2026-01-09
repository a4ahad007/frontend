'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRequireAuth } from '@/lib/auth';
import {
    Package,
    Search,
    ChevronLeft,
    ChevronRight,
    CheckCircle,
    Clock,
    XCircle,
    RefreshCw,
    MessageSquare,
    Filter,
} from 'lucide-react';

interface Order {
    id: string;
    order_number: string;
    shopify_order_id: string;
    total_price: string;
    currency: string;
    financial_status: string;
    fulfillment_status: string;
    shopify_created_at: string;
    customer: {
        id: string | null;
        name: string;
        email: string | null;
        phone: string | null;
    } | null;
    store: { id: string; name: string };
    confirmation_sent: boolean;
    fulfillment_sent: boolean;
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

export default function OrdersPage() {
    const router = useRouter();
    const auth = useRequireAuth(false);
    const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [financialFilter, setFinancialFilter] = useState('all');
    const [fulfillmentFilter, setFulfillmentFilter] = useState('all');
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
        fetchOrders();
    }, [currentPage, searchQuery, financialFilter, fulfillmentFilter]);

    const fetchOrders = async () => {
        setIsLoading(true);
        try {
            const token = sessionStorage.getItem('accessToken');
            const params = new URLSearchParams({ page: currentPage.toString(), page_size: '20' });
            if (searchQuery) params.append('search', searchQuery);
            if (financialFilter && financialFilter !== 'all') params.append('financial_status', financialFilter);
            if (fulfillmentFilter && fulfillmentFilter !== 'all') params.append('fulfillment_status', fulfillmentFilter);

            const response = await fetch(`${API_BASE}/api/orders/?${params}`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                setOrders(data.orders || []);
                setPagination(data.pagination);
            }
        } catch (err) {
            console.error('Failed to fetch orders:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusBadge = (status: string, type: 'financial' | 'fulfillment') => {
        const statusConfig: Record<string, { color: string; icon: React.ReactNode }> = {
            'PAID': { color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: <CheckCircle className="w-3 h-3" /> },
            'PENDING': { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', icon: <Clock className="w-3 h-3" /> },
            'REFUNDED': { color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: <XCircle className="w-3 h-3" /> },
            'AUTHORIZED': { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: <Clock className="w-3 h-3" /> },
            'FULFILLED': { color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: <CheckCircle className="w-3 h-3" /> },
            'unfulfilled': { color: 'bg-slate-500/20 text-slate-400 border-slate-500/30', icon: <Clock className="w-3 h-3" /> },
            'PARTIALLY_FULFILLED': { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', icon: <Clock className="w-3 h-3" /> },
        };
        const config = statusConfig[status] || statusConfig['PENDING'];
        return (
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${config.color}`}>
                {config.icon}
                {status.toLowerCase().replace('_', ' ')}
            </span>
        );
    };

    const formatCurrency = (amount: string, currency: string) => {
        return new Intl.NumberFormat('en-PK', { style: 'currency', currency: currency || 'PKR' }).format(parseFloat(amount));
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
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3" style={{ fontFamily: 'Sora, sans-serif' }}>
                        <Package className="w-8 h-8 text-emerald-400" />
                        Orders
                    </h1>
                    <p className="text-slate-400 mt-1">View and manage your synced Shopify orders.</p>
                </div>
                <button onClick={fetchOrders} className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-emerald-400 rounded-xl text-sm font-medium transition-all border border-white/10 hover:border-emerald-500/30">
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
                                placeholder="Search by order number, customer name, email..."
                                value={searchQuery}
                                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                                className="w-full bg-black/40 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none transition-all"
                            />
                        </div>
                    </div>

                    {/* Payment Status Filter */}
                    <Select value={financialFilter} onValueChange={(value) => { setFinancialFilter(value); setCurrentPage(1); }}>
                        <SelectTrigger className="min-w-[180px] bg-black/40 border-white/10 text-white focus:ring-1 focus:ring-emerald-500/50 rounded-xl h-[46px]">
                            <SelectValue placeholder="All Payment Status" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10 text-slate-200">
                            <SelectItem value="all" className="focus:bg-emerald-500/20 focus:text-emerald-400 cursor-pointer">All Payment Status</SelectItem>
                            <SelectItem value="paid" className="focus:bg-emerald-500/20 focus:text-emerald-400 cursor-pointer">Paid</SelectItem>
                            <SelectItem value="pending" className="focus:bg-emerald-500/20 focus:text-emerald-400 cursor-pointer">Pending</SelectItem>
                            <SelectItem value="refunded" className="focus:bg-emerald-500/20 focus:text-emerald-400 cursor-pointer">Refunded</SelectItem>
                        </SelectContent>
                    </Select>

                    {/* Fulfillment Filter */}
                    <Select value={fulfillmentFilter} onValueChange={(value) => { setFulfillmentFilter(value); setCurrentPage(1); }}>
                        <SelectTrigger className="min-w-[180px] bg-black/40 border-white/10 text-white focus:ring-1 focus:ring-emerald-500/50 rounded-xl h-[46px]">
                            <SelectValue placeholder="All Fulfillment" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10 text-slate-200">
                            <SelectItem value="all" className="focus:bg-emerald-500/20 focus:text-emerald-400 cursor-pointer">All Fulfillment</SelectItem>
                            <SelectItem value="unfulfilled" className="focus:bg-emerald-500/20 focus:text-emerald-400 cursor-pointer">Unfulfilled</SelectItem>
                            <SelectItem value="fulfilled" className="focus:bg-emerald-500/20 focus:text-emerald-400 cursor-pointer">Fulfilled</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Orders Table */}
            <div className="glass-card rounded-2xl overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-20">
                        <Package className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                        <p className="text-slate-400">No orders found.</p>
                        <p className="text-slate-500 text-sm mt-1">Connect your Shopify store to sync orders.</p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/10">
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Order</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Customer</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Total</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Payment</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Fulfillment</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Messages</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {orders.map((order) => (
                                        <tr key={order.id} onClick={() => router.push(`/dashboard/orders/${order.id}`)} className="hover:bg-white/5 cursor-pointer transition-colors">
                                            <td className="px-6 py-4"><span className="text-white font-medium">#{order.order_number}</span></td>
                                            <td className="px-6 py-4">
                                                <div>
                                                    <p className="text-white">{order.customer?.name || 'Guest'}</p>
                                                    {order.customer?.email && <p className="text-slate-400 text-xs">{order.customer.email}</p>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4"><span className="text-white font-medium">{formatCurrency(order.total_price, order.currency)}</span></td>
                                            <td className="px-6 py-4">{getStatusBadge(order.financial_status, 'financial')}</td>
                                            <td className="px-6 py-4">{getStatusBadge(order.fulfillment_status, 'fulfillment')}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {order.confirmation_sent && <span className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30" title="Confirmation sent"><MessageSquare className="w-3 h-3 text-emerald-400" /></span>}
                                                    {order.fulfillment_sent && <span className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/30" title="Fulfillment sent"><CheckCircle className="w-3 h-3 text-blue-400" /></span>}
                                                    {!order.confirmation_sent && !order.fulfillment_sent && <span className="text-slate-500 text-xs">—</span>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4"><span className="text-slate-400 text-sm">{new Date(order.shopify_created_at).toLocaleDateString()}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {pagination && pagination.total_pages > 1 && (
                            <div className="flex items-center justify-between px-6 py-4 border-t border-white/10">
                                <p className="text-slate-400 text-sm">
                                    Showing {((currentPage - 1) * pagination.page_size) + 1} to {Math.min(currentPage * pagination.page_size, pagination.total)} of {pagination.total} orders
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
