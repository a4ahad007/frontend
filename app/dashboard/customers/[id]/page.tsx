
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { customerApi, Customer } from "@/lib/api/customers";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Mail, Phone, MapPin, ShoppingBag, DollarSign, Calendar } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const PLATFORM_STYLES: Record<string, string> = {
    Shopify: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    TikTok: "bg-pink-500/10 text-pink-400 border-pink-500/20",
    Facebook: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    Manual: "bg-slate-500/10 text-slate-400 border-slate-500/20",
};

export default function CustomerDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [customer, setCustomer] = useState<Customer | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadCustomer() {
            if (!params || !params.id) return;
            try {
                const res = await customerApi.get(params.id as string);
                setCustomer(res as Customer);
            } catch (error) {
                console.error("Failed to load customer", error);
            } finally {
                setLoading(false);
            }
        }
        loadCustomer();
    }, [params]);

    if (loading) return <div className="p-20 text-center text-slate-400">Loading profile...</div>;
    if (!customer) return <div className="p-20 text-center text-red-400">Customer not found</div>;

    return (
        <div className="container mx-auto py-10 space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <Button variant="ghost" onClick={() => router.back()} className="text-slate-400 hover:text-white pl-0 hover:bg-transparent">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Customers
            </Button>

            {/* Header Profile Card */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 shadow-2xl backdrop-blur-xl p-8">
                <div className="absolute top-0 right-0 p-4 opacity-50">
                    <div className="h-32 w-32 rounded-full bg-emerald-500/10 blur-3xl" />
                </div>

                <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10">
                    <Avatar className="h-24 w-24 border-2 border-white/10 shadow-xl">
                        <AvatarFallback className="bg-slate-800 text-3xl text-slate-400">
                            {customer.first_name?.[0]}{customer.last_name?.[0]}
                        </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 text-center md:text-left space-y-4">
                        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-white font-sora">{customer.first_name} {customer.last_name}</h1>
                                <div className="flex items-center justify-center md:justify-start gap-3 mt-2">
                                    <Badge variant="outline" className={cn("px-3 py-1", PLATFORM_STYLES[customer.platform] || PLATFORM_STYLES.Manual)}>
                                        {customer.platform}
                                    </Badge>
                                    <span className="text-xs text-slate-500">
                                        Joined {format(new Date(customer.created_at), 'MMM d, yyyy')}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 text-sm text-slate-300">
                            {customer.email && (
                                <div className="flex items-center gap-2">
                                    <Mail className="h-4 w-4 text-emerald-500" />
                                    {customer.email}
                                </div>
                            )}
                            {customer.phone && (
                                <div className="flex items-center gap-2">
                                    <Phone className="h-4 w-4 text-emerald-500" />
                                    {customer.phone}
                                </div>
                            )}
                            {(customer.city || customer.country) && (
                                <div className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-emerald-500" />
                                    {customer.city}{customer.city && customer.country ? ', ' : ''}{customer.country}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors">
                    <CardContent className="p-6 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-400">Total Spent</p>
                            <h3 className="text-2xl font-bold text-white mt-1">Rs {parseFloat(customer.total_spent).toLocaleString('en-PK')}</h3>
                        </div>
                        <div className="p-3 bg-emerald-500/20 rounded-full text-emerald-400">
                            <DollarSign className="h-6 w-6" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors">
                    <CardContent className="p-6 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-400">Total Orders</p>
                            <h3 className="text-2xl font-bold text-white mt-1">{customer.total_orders}</h3>
                        </div>
                        <div className="p-3 bg-blue-500/20 rounded-full text-blue-400">
                            <ShoppingBag className="h-6 w-6" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors">
                    <CardContent className="p-6 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-400">Last Order</p>
                            <h3 className="text-lg font-bold text-white mt-1">
                                {customer.last_order_at ? format(new Date(customer.last_order_at), 'MMM d, yyyy') : 'Never'}
                            </h3>
                        </div>
                        <div className="p-3 bg-purple-500/20 rounded-full text-purple-400">
                            <Calendar className="h-6 w-6" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Orders */}
            <div className="space-y-4">
                <h2 className="text-xl font-bold text-white font-sora">Recent Orders</h2>
                <div className="rounded-xl border border-white/10 bg-slate-900/40 overflow-hidden">
                    {customer.recent_orders && customer.recent_orders.length > 0 ? (
                        <table className="w-full text-sm">
                            <thead className="bg-white/5 border-b border-white/10 text-left">
                                <tr>
                                    <th className="p-4 text-slate-400 font-medium">Order</th>
                                    <th className="p-4 text-slate-400 font-medium">Date</th>
                                    <th className="p-4 text-slate-400 font-medium">Status</th>
                                    <th className="p-4 text-right text-slate-400 font-medium">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {customer.recent_orders.map(order => (
                                    <tr key={order.id} className="hover:bg-white/5 transition-colors">
                                        <td className="p-4 text-white font-medium">{order.order_number}</td>
                                        <td className="p-4 text-slate-300">{format(new Date(order.shopify_created_at), 'MMM d, yyyy')}</td>
                                        <td className="p-4">
                                            <Badge variant="secondary" className={cn(
                                                "bg-white/10 text-slate-300 border-white/10",
                                                order.financial_status === 'paid' && "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
                                            )}>
                                                {order.financial_status}
                                            </Badge>
                                        </td>
                                        <td className="p-4 text-right text-white font-mono">Rs {parseFloat(order.total_price).toLocaleString('en-PK')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="p-8 text-center text-slate-500">No orders found.</div>
                    )}
                </div>
            </div>
        </div>
    );
}
