'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminSidebar } from '@/components/admin-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { useRequireAuth } from '@/lib/auth';
import { api, Client } from '@/lib/api';

export default function ClientsPage() {
    const auth = useRequireAuth(true);
    const [clients, setClients] = useState<Client[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (auth.isAuthenticated && auth.isAdmin) {
            loadClients();
        }
    }, [auth.isAuthenticated, auth.isAdmin]);

    const loadClients = async () => {
        try {
            setIsLoading(true);
            const searchParam = search ? `?search=${encodeURIComponent(search)}` : '';
            const data = await api.get<Client[]>(`/admin/clients/${searchParam}`);
            setClients(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load clients');
        } finally {
            setIsLoading(false);
        }
    };

    const toggleClientStatus = async (client: Client) => {
        try {
            await api.patch<Client>(`/admin/clients/${client.id}/`, {
                is_active: !client.is_active,
            });
            loadClients();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update client');
        }
    };

    if (auth.isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-emerald-glow">
                <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <SidebarProvider defaultOpen={false}>
            <div className="flex min-h-screen w-full bg-emerald-glow">
                <AdminSidebar />

                <SidebarInset className="bg-transparent">
                    {/* Background Effects */}
                    <div className="absolute inset-0 gradient-mesh opacity-50 pointer-events-none" />

                    <div className="relative z-10 p-8">
                        <div className="max-w-6xl mx-auto">
                            {/* Header */}
                            <div className="flex justify-between items-center mb-8 animate-in">
                                <div>
                                    <h1 className="text-3xl font-bold text-white tracking-tight" style={{ fontFamily: 'Sora, sans-serif' }}>
                                        Clients
                                    </h1>
                                    <p className="text-slate-400 mt-1">Manage your client accounts</p>
                                </div>
                                <Link
                                    href="/admin/clients/new"
                                    className="btn-emerald px-5 py-2.5 rounded-xl font-semibold text-white text-sm flex items-center gap-2"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                    </svg>
                                    New Client
                                </Link>
                            </div>

                            {/* Search */}
                            <div className="glass-card rounded-xl p-4 mb-6 animate-in delay-1">
                                <div className="flex gap-3">
                                    <div className="relative flex-1 max-w-md">
                                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                        <input
                                            type="text"
                                            placeholder="Search by company name..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && loadClients()}
                                            className="w-full pl-10 pr-4 py-2.5 rounded-lg input-dark bg-black/40 border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all"
                                        />
                                    </div>
                                    <button
                                        onClick={loadClients}
                                        className="px-4 py-2.5 rounded-lg btn-ghost bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all font-medium text-sm"
                                    >
                                        Search
                                    </button>
                                </div>
                            </div>

                            {/* Error */}
                            {error && (
                                <div className="flex items-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20 mb-6">
                                    <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-red-400 text-sm">{error}</span>
                                </div>
                            )}

                            {/* Clients Table */}
                            <div className="glass-card rounded-xl overflow-hidden animate-in delay-2">
                                <div className="p-4 border-b border-white/5">
                                    <h2 className="font-semibold text-white">All Clients ({clients.length})</h2>
                                </div>

                                {isLoading ? (
                                    <div className="flex justify-center py-16">
                                        <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
                                    </div>
                                ) : clients.length === 0 ? (
                                    <div className="text-center py-16">
                                        <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center mx-auto mb-4 border border-white/5">
                                            <svg className="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                        </div>
                                        <p className="text-slate-400">No clients found</p>
                                        <p className="text-slate-600 text-sm mt-1">Create your first client to get started</p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead>
                                                <tr className="border-b border-white/5 bg-white/5">
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Company</th>
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Quota</th>
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Team</th>
                                                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {clients.map((client) => (
                                                    <tr key={client.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                                                        <td className="py-4 px-4">
                                                            <div>
                                                                <p className="font-medium text-white">{client.company_name}</p>
                                                                <p className="text-sm text-slate-500">{client.owner_email}</p>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${client.is_active
                                                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                                                                : 'bg-slate-500/15 text-slate-400 border border-slate-500/20'
                                                                }`}>
                                                                <span className={`w-1.5 h-1.5 rounded-full ${client.is_active ? 'bg-emerald-400' : 'bg-slate-500'
                                                                    }`} />
                                                                {client.is_active ? 'Active' : 'Disabled'}
                                                            </span>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-20 bg-black/40 rounded-full h-1.5 border border-white/5">
                                                                    <div
                                                                        className={`h-full rounded-full ${client.quota_percentage > 80 ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]' :
                                                                            client.quota_percentage > 50 ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                                                                            }`}
                                                                        style={{ width: `${Math.min(client.quota_percentage, 100)}%` }}
                                                                    />
                                                                </div>
                                                                <span className="text-xs text-slate-500">
                                                                    {client.current_month_usage}/{client.monthly_message_quota}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <span className="text-slate-400 bg-white/5 px-2 py-0.5 rounded text-xs">{client.team_count || 1}</span>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <div className="flex gap-2">
                                                                <Link
                                                                    href={`/admin/clients/${client.id}`}
                                                                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all text-xs font-medium hover:border-emerald-500/30"
                                                                >
                                                                    View
                                                                </Link>
                                                                <button
                                                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${client.is_active
                                                                        ? 'bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20'
                                                                        : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                                                                        }`}
                                                                    onClick={() => toggleClientStatus(client)}
                                                                >
                                                                    {client.is_active ? 'Disable' : 'Enable'}
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </SidebarInset>
            </div>
        </SidebarProvider>
    );
}
