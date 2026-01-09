'use client';

import { useEffect, useState } from 'react';
import { useRequireAuth } from '@/lib/auth';
import {
    Shield,
    User,
    Store,
    ChevronRight,
    Key,
    Mail,
    Building,
    LogOut
} from 'lucide-react';
import { useRouter } from 'next/navigation';

interface UserInfo {
    name: string;
    email: string;
    role: string;
    client?: { company_name: string };
}

export default function SettingsPage() {
    const auth = useRequireAuth(false);
    const router = useRouter();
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
            } catch {
                // Invalid token
            }
        }
    }, []);

    const handleSignOut = () => {
        sessionStorage.removeItem('accessToken');
        sessionStorage.removeItem('refreshToken');
        router.push('/login');
    };

    if (auth.isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-stone-950">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3" style={{ fontFamily: 'Sora, sans-serif' }}>
                    <Shield className="w-8 h-8 text-emerald-400" />
                    Account Settings
                </h1>
                <p className="text-slate-400 mt-1">Manage your profile and account preferences.</p>
            </div>

            {/* Profile Card */}
            <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-emerald-500/20">
                        {userInfo?.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-center md:text-left space-y-2 flex-1">
                        <h2 className="text-2xl font-bold text-white">{userInfo?.name}</h2>
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-300">
                            <span className="flex items-center gap-2 text-sm bg-black/20 px-3 py-1 rounded-full border border-white/5">
                                <Mail className="w-4 h-4 text-emerald-400" />
                                {userInfo?.email}
                            </span>
                            <span className="flex items-center gap-2 text-sm bg-black/20 px-3 py-1 rounded-full border border-white/5">
                                <Shield className="w-4 h-4 text-emerald-400" />
                                <span className="capitalize">{userInfo?.role} Access</span>
                            </span>
                            {userInfo?.client?.company_name && (
                                <span className="flex items-center gap-2 text-sm bg-black/20 px-3 py-1 rounded-full border border-white/5">
                                    <Building className="w-4 h-4 text-emerald-400" />
                                    {userInfo.client.company_name}
                                </span>
                            )}
                        </div>
                    </div>
                    <button
                        onClick={handleSignOut}
                        className="px-6 py-3 bg-white/5 hover:bg-red-500/10 text-white hover:text-red-400 border border-white/10 hover:border-red-500/30 rounded-xl transition-all flex items-center gap-2 font-medium"
                    >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </button>
                </div>
            </div>

            {/* Account Actions */}
            <div className="grid md:grid-cols-2 gap-4">
                <div className="glass-card p-6 rounded-2xl group cursor-pointer hover:bg-white/5 transition-all border border-white/10 hover:border-emerald-500/30">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
                                <Key className="w-6 h-6 text-purple-400" />
                            </div>
                            <div>
                                <h3 className="font-medium text-white group-hover:text-emerald-400 transition-colors">Change Password</h3>
                                <p className="text-sm text-slate-400">Update your account password</p>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                    </div>
                </div>

                <div className="glass-card p-6 rounded-2xl group cursor-pointer hover:bg-white/5 transition-all border border-white/10 hover:border-emerald-500/30">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                                <User className="w-6 h-6 text-blue-400" />
                            </div>
                            <div>
                                <h3 className="font-medium text-white group-hover:text-emerald-400 transition-colors">Edit Profile</h3>
                                <p className="text-sm text-slate-400">Update your personal details</p>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                    </div>
                </div>

                <div className="glass-card p-6 rounded-2xl group cursor-pointer hover:bg-white/5 transition-all border border-white/10 hover:border-emerald-500/30">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center group-hover:bg-amber-500/20 transition-colors">
                                <Store className="w-6 h-6 text-amber-400" />
                            </div>
                            <div>
                                <h3 className="font-medium text-white group-hover:text-emerald-400 transition-colors">Company Details</h3>
                                <p className="text-sm text-slate-400">Manage company information</p>
                            </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                    </div>
                </div>
            </div>
        </div>
    );
}
