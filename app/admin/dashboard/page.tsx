'use client';

import { useEffect, useState } from 'react';
import { AdminSidebar } from '@/components/admin-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { useRequireAuth } from '@/lib/auth';
import { api, AdminStats } from '@/lib/api';

export default function AdminDashboardPage() {
    const auth = useRequireAuth(true);
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (auth.isAuthenticated && auth.isAdmin) {
            loadStats();
        }
    }, [auth.isAuthenticated, auth.isAdmin]);

    const loadStats = async () => {
        try {
            const data = await api.get<AdminStats>('/admin/stats/');
            setStats(data);
        } catch (err) {
            console.error('Failed to load stats:', err);
        } finally {
            setIsLoading(false);
        }
    };

    if (auth.isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-950">
                <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <SidebarProvider defaultOpen={false}>
            <div className="flex min-h-screen w-full bg-emerald-glow">
                <AdminSidebar />

                <SidebarInset className="bg-transparent">
                    <main className="flex-1 relative">
                        {/* Subtle Gradient Mesh */}
                        <div className="absolute inset-0 gradient-mesh pointer-events-none" />

                        <div className="relative z-10 p-8">
                            <div className="max-w-6xl mx-auto">
                                {/* Header */}
                                <div className="mb-10 animate-in">
                                    <h1 className="text-3xl font-bold text-white tracking-tight" style={{ fontFamily: 'Sora, sans-serif' }}>
                                        Dashboard
                                    </h1>
                                    <p className="text-slate-400 mt-1">Welcome back. Here&apos;s your overview.</p>
                                </div>

                                {/* Stats Grid */}
                                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-10">
                                    {/* Total Clients */}
                                    <div className="stat-card p-6 animate-in delay-1">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                                                <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-400">Total Clients</p>
                                                <p className="text-2xl font-bold text-white">
                                                    {isLoading ? '—' : stats?.total_clients || 0}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Active Clients */}
                                    <div className="stat-card p-6 animate-in delay-2">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-cyan-500/15 flex items-center justify-center">
                                                <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-400">Active</p>
                                                <p className="text-2xl font-bold text-white">
                                                    {isLoading ? '—' : stats?.active_clients || 0}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Messages This Month */}
                                    <div className="stat-card p-6 animate-in delay-3">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-violet-500/15 flex items-center justify-center">
                                                <svg className="w-6 h-6 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-400">Messages</p>
                                                <p className="text-2xl font-bold text-white">
                                                    {isLoading ? '—' : stats?.total_messages_this_month?.toLocaleString() || 0}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Near Quota */}
                                    <div className="stat-card p-6 animate-in delay-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-amber-500/15 flex items-center justify-center">
                                                <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-400">Near Quota</p>
                                                <p className="text-2xl font-bold text-white">
                                                    {isLoading ? '—' : stats?.clients_near_quota || 0}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Quick Actions */}
                                <div className="animate-in delay-5">
                                    <h2 className="text-lg font-semibold text-white mb-4" style={{ fontFamily: 'Sora, sans-serif' }}>
                                        Quick Actions
                                    </h2>
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <a href="/admin/clients/new" className="group glass-card rounded-xl p-5 flex items-center gap-4 transition-all duration-300 hover:bg-white/10 hover:-translate-y-1">
                                            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 flex items-center justify-center group-hover:bg-emerald-500/25 transition-colors">
                                                <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                                </svg>
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-white group-hover:text-emerald-400 transition-colors">Create New Client</h3>
                                                <p className="text-sm text-slate-500">Set up a new client account</p>
                                            </div>
                                            <svg className="w-5 h-5 text-slate-600 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </a>

                                        <a href="/admin/clients" className="group glass-card rounded-xl p-5 flex items-center gap-4 transition-all duration-300 hover:bg-white/10 hover:-translate-y-1">
                                            <div className="w-12 h-12 rounded-xl bg-cyan-500/15 flex items-center justify-center group-hover:bg-cyan-500/25 transition-colors">
                                                <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                                                </svg>
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-white group-hover:text-cyan-400 transition-colors">View All Clients</h3>
                                                <p className="text-sm text-slate-500">Manage existing clients</p>
                                            </div>
                                            <svg className="w-5 h-5 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </main>
                </SidebarInset>
            </div>
        </SidebarProvider>
    );
}
