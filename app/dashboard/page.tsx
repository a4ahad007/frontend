
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from "next/navigation";

// UserInfo interface duplicated locally or could be shared, 
// strictly for local state usage if needed, but here we just need to display stats.
// Actually layout handles the user info fetching for the sidebar.
// This page can fetch its own data or just display static/fetched dashboard widgets.

interface UserInfo {
    name: string;
    email: string;
    role: string;
    client?: {
        company_name: string;
    };
}

export default function ClientDashboardPage() {
    // Auth is handled by layout (optional, but good to keep double check or rely on layout guard)
    // Note: Layout runs useRequireAuth, so we might inevitably run it twice or rely on layout.
    // Ideally useRequireAuth is context-based or lightweight.

    // Re-fetch user info for the "Welcome back" message specifically.
    const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
    useEffect(() => {
        const token = sessionStorage.getItem('accessToken');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                setUserInfo({
                    name: payload.name || 'User',
                    email: payload.email || '',
                    role: payload.role || 'viewer',
                    client: payload.company_name ? { company_name: payload.company_name } : undefined,
                });
            } catch { }
        }
    }, []);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white tracking-tight" style={{ fontFamily: 'Sora, sans-serif' }}>
                    Welcome back
                </h1>
                <p className="text-slate-400 mt-1">
                    Here's what's happening with {userInfo?.client?.company_name || 'your account'} today.
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl -mr-16 -mt-16 group-hover:bg-blue-500/20 transition-all" />
                    <h3 className="text-sm font-medium text-slate-400 relative z-10">Messages This Month</h3>
                    <div className="mt-4 relative z-10">
                        <p className="text-3xl font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>0</p>
                        <p className="text-xs text-slate-500 mt-1">Quota: Unlimited</p>
                    </div>
                </div>

                <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl -mr-16 -mt-16 group-hover:bg-emerald-500/20 transition-all" />
                    <h3 className="text-sm font-medium text-slate-400 relative z-10">Delivery Rate</h3>
                    <div className="mt-4 relative z-10">
                        <p className="text-3xl font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>--%</p>
                        <p className="text-xs text-slate-500 mt-1">No messages yet</p>
                    </div>
                </div>

                <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl -mr-16 -mt-16 group-hover:bg-purple-500/20 transition-all" />
                    <h3 className="text-sm font-medium text-slate-400 relative z-10">Active Campaigns</h3>
                    <div className="mt-4 relative z-10">
                        <p className="text-3xl font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>0</p>
                        <p className="text-xs text-slate-500 mt-1">No active campaigns</p>
                    </div>
                </div>
            </div>

            {/* Getting Started */}
            <div className="glass-card rounded-2xl p-8">
                <h2 className="text-xl font-bold text-white mb-6" style={{ fontFamily: 'Sora, sans-serif' }}>Getting Started</h2>
                <div className="space-y-4">
                    {[
                        { step: 1, title: 'Connect your Shopify store', desc: 'Add your store credentials to start syncing orders' },
                        { step: 2, title: 'Set up WhatsApp', desc: 'Configure ITS credentials for messaging' },
                        { step: 3, title: 'Create your first campaign', desc: 'Send targeted messages to your customers' }
                    ].map((item, i) => (
                        <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5 group hover:bg-white/10 transition-colors">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-bold border border-emerald-500/20 group-hover:scale-105 transition-transform">
                                {item.step}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-medium text-white group-hover:text-emerald-400 transition-colors">{item.title}</h3>
                                <p className="text-sm text-slate-400 truncate">{item.desc}</p>
                            </div>
                            <span className="flex-shrink-0 text-xs px-2 py-1 rounded bg-slate-800 text-slate-400 border border-white/5">Coming soon</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
