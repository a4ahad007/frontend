
"use client";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Customer } from "@/lib/api/customers";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Users } from "lucide-react";

interface CustomerTableProps {
    customers: Customer[];
    loading: boolean;
}

const PLATFORM_STYLES: Record<string, string> = {
    Shopify: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    TikTok: "bg-pink-500/10 text-pink-400 border-pink-500/20",
    Facebook: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    Instagram: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    Manual: "bg-slate-500/10 text-slate-400 border-slate-500/20",
    Other: "bg-amber-500/10 text-amber-400 border-amber-500/20",
};

export function CustomerTable({ customers, loading }: CustomerTableProps) {
    const router = useRouter();

    if (loading) {
        return <div className="text-center py-20 text-slate-400">Loading customers...</div>;
    }

    if (customers.length === 0) {
        return (
            <div className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-sm p-12 text-center flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mb-4 border border-white/5">
                    <Users className="w-8 h-8 text-slate-500" />
                </div>
                <h3 className="text-lg font-medium text-white font-sora">No customers found</h3>
                <p className="text-slate-400 max-w-sm mt-2 mb-6">
                    Get started by importing customers from CSV or connecting a platform.
                </p>
            </div>
        );
    }

    return (
        <div className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-sm overflow-hidden shadow-xl">
            <Table>
                <TableHeader className="bg-white/5 border-b border-white/10">
                    <TableRow className="border-white/10 hover:bg-white/5">
                        <TableHead className="text-slate-400">Customer</TableHead>
                        <TableHead className="text-slate-400">Platform</TableHead>
                        <TableHead className="text-slate-400">Location</TableHead>
                        <TableHead className="text-right text-slate-400">Orders</TableHead>
                        <TableHead className="text-right text-slate-400">Spent</TableHead>
                        <TableHead className="text-right text-slate-400">Joined</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {customers.map((customer) => (
                        <TableRow
                            key={customer.id}
                            className="border-white/10 hover:bg-white/5 cursor-pointer transition-colors"
                            onClick={() => router.push(`/dashboard/customers/${customer.id}`)}
                        >
                            <TableCell className="font-medium text-slate-200">
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-8 w-8 bg-slate-800 border border-white/10">
                                        <AvatarFallback className="bg-slate-800 text-slate-400 text-xs">
                                            {customer.first_name?.[0]}{customer.last_name?.[0]}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-semibold">{customer.first_name} {customer.last_name}</span>
                                        <span className="text-xs text-slate-500">{customer.email || customer.phone}</span>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline" className={cn("capitalize border", PLATFORM_STYLES[customer.platform] || PLATFORM_STYLES.Manual)}>
                                    {customer.platform}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-slate-400">
                                {customer.city && <span>{customer.city}, </span>}
                                {customer.country}
                            </TableCell>
                            <TableCell className="text-right text-slate-300 font-mono text-sm">
                                {customer.total_orders}
                            </TableCell>
                            <TableCell className="text-right text-emerald-400 font-mono font-medium text-sm">
                                Rs {parseFloat(customer.total_spent).toLocaleString('en-PK')}
                            </TableCell>
                            <TableCell className="text-right text-slate-500 text-xs">
                                {format(new Date(customer.created_at), 'MMM d, yyyy')}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
