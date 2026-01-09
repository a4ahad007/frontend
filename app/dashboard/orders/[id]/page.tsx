'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useRequireAuth } from '@/lib/auth';
import {
    ArrowLeft,
    Package,
    User,
    MapPin,
    CreditCard,
    Truck,
    MessageSquare,
    CheckCircle,
    Clock,
} from 'lucide-react';

interface OrderDetail {
    id: string;
    order_number: string;
    shopify_order_id: string;
    total_price: string;
    currency: string;
    financial_status: string;
    fulfillment_status: string;
    shopify_created_at: string;
    created_at: string;
    customer: {
        id: string | null;
        name: string;
        email: string | null;
        phone: string | null;
        city: string | null;
        country: string | null;
    } | null;
    store: { id: string; name: string; url: string };
    line_items: { id: string; title: string; quantity: number; price: string; sku: string }[];
    messaging: {
        confirmation_sent: boolean;
        confirmation_sent_at: string | null;
        fulfillment_sent: boolean;
        fulfillment_sent_at: string | null;
    };
}

interface UserInfo {
    client?: { company_name: string };
}

export default function OrderDetailPage() {
    const router = useRouter();
    const params = useParams();
    const auth = useRequireAuth(false);
    const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
    const [order, setOrder] = useState<OrderDetail | null>(null);
    const [isLoading, setIsLoading] = useState(true);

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
        if (params.id) {
            fetchOrderDetail();
        }
    }, [params.id]);

    const fetchOrderDetail = async () => {
        try {
            const token = sessionStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE}/api/orders/${params.id}/`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                setOrder(data);
            } else {
                router.push('/dashboard/orders');
            }
        } catch (err) {
            console.error('Failed to fetch order:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const formatCurrency = (amount: string, currency: string) => {
        return new Intl.NumberFormat('en-PK', { style: 'currency', currency: currency || 'PKR' }).format(parseFloat(amount));
    };

    if (auth.isLoading || isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-stone-950">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    if (!order) return null;

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Back Button */}
            <button onClick={() => router.push('/dashboard/orders')} className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                <ArrowLeft className="w-5 h-5" />
                Back to Orders
            </button>

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3" style={{ fontFamily: 'Sora, sans-serif' }}>
                        <Package className="w-8 h-8 text-emerald-400" />
                        Order #{order.order_number}
                    </h1>
                    <p className="text-slate-400 mt-1">{new Date(order.shopify_created_at).toLocaleString()}</p>
                </div>
                <div className="text-right">
                    <p className="text-3xl font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>
                        {formatCurrency(order.total_price, order.currency)}
                    </p>
                    <div className="flex gap-2 mt-2">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${order.financial_status === 'PAID' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'}`}>
                            <CreditCard className="w-3 h-3" />{order.financial_status.toLowerCase()}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${order.fulfillment_status === 'FULFILLED' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-slate-500/20 text-slate-400 border-slate-500/30'}`}>
                            <Truck className="w-3 h-3" />{order.fulfillment_status.toLowerCase()}
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Line Items */}
                    <div className="glass-card rounded-2xl p-6">
                        <h2 className="text-lg font-semibold text-white mb-4" style={{ fontFamily: 'Sora, sans-serif' }}>Order Items</h2>
                        <div className="space-y-4">
                            {order.line_items.map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                                    <div>
                                        <p className="text-white font-medium">{item.title}</p>
                                        <p className="text-slate-400 text-sm">SKU: {item.sku || 'N/A'} • Qty: {item.quantity}</p>
                                    </div>
                                    <p className="text-white font-medium">{formatCurrency(item.price, order.currency)}</p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-4 border-t border-white/10 flex justify-between">
                            <span className="text-slate-400">Total</span>
                            <span className="text-xl font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>{formatCurrency(order.total_price, order.currency)}</span>
                        </div>
                    </div>

                    {/* Messaging Status */}
                    <div className="glass-card rounded-2xl p-6">
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2" style={{ fontFamily: 'Sora, sans-serif' }}>
                            <MessageSquare className="w-5 h-5 text-emerald-400" />
                            WhatsApp Messages
                        </h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div className={`p-4 rounded-xl border ${order.messaging.confirmation_sent ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-white/5 border-white/5'}`}>
                                <div className="flex items-center gap-2 mb-2">
                                    {order.messaging.confirmation_sent ? <CheckCircle className="w-5 h-5 text-emerald-400" /> : <Clock className="w-5 h-5 text-slate-500" />}
                                    <span className="text-white font-medium">Order Confirmation</span>
                                </div>
                                <p className="text-slate-400 text-sm">
                                    {order.messaging.confirmation_sent ? `Sent ${new Date(order.messaging.confirmation_sent_at!).toLocaleString()}` : 'Not sent yet'}
                                </p>
                            </div>
                            <div className={`p-4 rounded-xl border ${order.messaging.fulfillment_sent ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-white/5 border-white/5'}`}>
                                <div className="flex items-center gap-2 mb-2">
                                    {order.messaging.fulfillment_sent ? <CheckCircle className="w-5 h-5 text-emerald-400" /> : <Clock className="w-5 h-5 text-slate-500" />}
                                    <span className="text-white font-medium">Shipping Update</span>
                                </div>
                                <p className="text-slate-400 text-sm">
                                    {order.messaging.fulfillment_sent ? `Sent ${new Date(order.messaging.fulfillment_sent_at!).toLocaleString()}` : 'Not sent yet'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Customer Info */}
                    <div className="glass-card rounded-2xl p-6">
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2" style={{ fontFamily: 'Sora, sans-serif' }}>
                            <User className="w-5 h-5 text-emerald-400" />Customer
                        </h2>
                        {order.customer ? (
                            <div className="space-y-3">
                                <div><p className="text-white font-medium">{order.customer.name}</p></div>
                                {order.customer.email && <div><p className="text-slate-400 text-sm">Email</p><p className="text-white">{order.customer.email}</p></div>}
                                {order.customer.phone && <div><p className="text-slate-400 text-sm">Phone</p><p className="text-white">{order.customer.phone}</p></div>}
                                {(order.customer.city || order.customer.country) && (
                                    <div className="flex items-start gap-2">
                                        <MapPin className="w-4 h-4 text-slate-500 mt-0.5" />
                                        <p className="text-slate-300">{[order.customer.city, order.customer.country].filter(Boolean).join(', ')}</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <p className="text-slate-400">Guest checkout</p>
                        )}
                    </div>

                    {/* Store Info */}
                    <div className="glass-card rounded-2xl p-6">
                        <h2 className="text-lg font-semibold text-white mb-4" style={{ fontFamily: 'Sora, sans-serif' }}>Store</h2>
                        <p className="text-white">{order.store.name}</p>
                        <p className="text-slate-400 text-sm">{order.store.url}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
