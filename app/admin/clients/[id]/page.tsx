'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/admin-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { useRequireAuth } from '@/lib/auth';
import { api, ClientDetail } from '@/lib/api';

export default function ClientDetailPage() {
    const auth = useRequireAuth(true);
    const params = useParams();
    const router = useRouter();
    const clientId = params.id as string;

    const [client, setClient] = useState<ClientDetail | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Password Reset State
    const [resettingPassword, setResettingPassword] = useState(false);
    const [showResetConfirm, setShowResetConfirm] = useState(false);
    const [newPassword, setNewPassword] = useState<string | null>(null);
    const [isCopied, setIsCopied] = useState(false);

    const [editForm, setEditForm] = useState({
        company_name: '',
        monthly_message_quota: 0,
        owner_name: '',
        owner_email: '',
    });

    useEffect(() => {
        if (auth.isAuthenticated && auth.isAdmin && clientId) {
            loadClient();
        }
    }, [auth.isAuthenticated, auth.isAdmin, clientId]);

    const loadClient = async () => {
        try {
            setIsLoading(true);
            const data = await api.get<ClientDetail & { owner_name?: string; owner_email?: string }>(`/admin/clients/${clientId}/`);
            setClient(data);
            setEditForm({
                company_name: data.company_name,
                monthly_message_quota: data.monthly_message_quota,
                owner_name: data.owner_name || '',
                owner_email: data.owner_email || '',
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load client');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setIsSaving(true);
            await api.patch<ClientDetail>(`/admin/clients/${clientId}/`, editForm);
            setIsEditing(false);
            loadClient();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update client');
        } finally {
            setIsSaving(false);
        }
    };

    const toggleStatus = async () => {
        if (!client) return;
        try {
            await api.patch<ClientDetail>(`/admin/clients/${clientId}/`, {
                is_active: !client.is_active,
            });
            loadClient();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update status');
        }
    };

    const initiateReset = () => {
        setShowResetConfirm(true);
    };

    const handleResetPassword = async () => {
        try {
            setResettingPassword(true);
            setShowResetConfirm(false);
            const data = await api.post<{ generated_password: string; message: string }>(`/admin/clients/${clientId}/reset-password/`, {});
            setNewPassword(data.generated_password);
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to reset password');
        } finally {
            setResettingPassword(false);
        }
    };

    const copyToClipboard = async () => {
        if (newPassword) {
            await navigator.clipboard.writeText(newPassword);
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        }
    };

    if (auth.isLoading || isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-emerald-glow">
                <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (error && !client) {
        return (
            <SidebarProvider defaultOpen={false}>
                <div className="flex min-h-screen w-full bg-emerald-glow">
                    <AdminSidebar />
                    <SidebarInset className="bg-transparent">
                        <main className="flex-1 p-8 relative">
                            <div className="absolute inset-0 gradient-mesh opacity-50 pointer-events-none" />
                            <div className="relative z-10 flex items-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                                <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span className="text-red-400 text-sm">{error}</span>
                            </div>
                        </main>
                    </SidebarInset>
                </div>
            </SidebarProvider>
        );
    }

    return (
        <SidebarProvider defaultOpen={false}>
            <div className="flex min-h-screen w-full bg-emerald-glow">
                <AdminSidebar />

                <SidebarInset className="bg-transparent">
                    <main className="flex-1 relative">
                        <div className="absolute inset-0 gradient-mesh opacity-50 pointer-events-none" />

                        <div className="relative z-10 p-8">
                            <div className="max-w-5xl mx-auto">
                                {/* Header */}
                                <div className="flex justify-between items-start mb-8 animate-in">
                                    <div>
                                        <button
                                            onClick={() => router.push('/admin/clients')}
                                            className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm mb-4"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                            </svg>
                                            Back to Clients
                                        </button>
                                        <h1 className="text-3xl font-bold text-white tracking-tight" style={{ fontFamily: 'Sora, sans-serif' }}>
                                            {client?.company_name}
                                        </h1>
                                        <p className="text-slate-400 mt-1 flex items-center gap-2">
                                            Client ID: <span className="font-mono text-xs bg-white/5 px-2 py-0.5 rounded text-slate-500">{client?.id}</span>
                                        </p>
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={initiateReset}
                                            disabled={resettingPassword}
                                            className="px-4 py-2 rounded-xl text-sm font-semibold bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 transition-all"
                                        >
                                            {resettingPassword ? 'Resetting...' : 'Reset Password'}
                                        </button>
                                        <button
                                            onClick={toggleStatus}
                                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${client?.is_active
                                                ? 'bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20'
                                                : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                                                }`}
                                        >
                                            {client?.is_active ? 'Disable Client' : 'Enable Client'}
                                        </button>
                                    </div>
                                </div>

                                {/* Confirmation Modal */}
                                {showResetConfirm && (
                                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
                                        <div className="glass-card-heavy max-w-md w-full p-6 rounded-2xl shadow-2xl border border-white/10">
                                            <div className="flex items-center gap-4 mb-4">
                                                <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center flex-shrink-0 border border-red-500/20">
                                                    <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-white">Reset Password?</h3>
                                                    <p className="text-slate-400 text-sm mt-1">
                                                        Are you sure you want to reset the password for this client? The old password will stop working immediately.
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex gap-3 justify-end mt-6">
                                                <button
                                                    onClick={() => setShowResetConfirm(false)}
                                                    className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleResetPassword}
                                                    className="px-4 py-2 rounded-lg text-sm font-medium bg-red-500 hover:bg-red-400 text-white shadow-lg shadow-red-500/20 transition-all border border-red-400/20"
                                                >
                                                    Yes, Reset Password
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Success Modal with Copy */}
                                {newPassword && (
                                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
                                        <div className="glass-card-heavy max-w-md w-full p-8 rounded-2xl animate-in zoom-in-95 border border-white/10 shadow-2xl">
                                            <div className="text-center mb-6">
                                                <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                                                    <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                                                    </svg>
                                                </div>
                                                <h3 className="text-xl font-bold text-white mb-2">Password Reset Successful</h3>
                                                <p className="text-slate-400 text-sm">Copy the new password below. It won't be shown again.</p>
                                            </div>

                                            <div className="relative group mb-6">
                                                <div className="bg-black/60 rounded-xl p-4 border border-emerald-500/20 flex items-center justify-between gap-3">
                                                    <code className="font-mono text-emerald-400 text-lg tracking-wider overflow-hidden text-ellipsis">
                                                        {newPassword}
                                                    </code>
                                                    <button
                                                        onClick={copyToClipboard}
                                                        className="p-2 rounded-lg hover:bg-emerald-500/20 text-emerald-500/70 hover:text-emerald-400 transition-colors"
                                                        title="Copy to clipboard"
                                                    >
                                                        {isCopied ? (
                                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 011.414.414l2.707 2.707a1 1 0 01.414 1.414V7m0 0h2a2 2 0 012 2v3m-16 0h16" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                                {isCopied && (
                                                    <div className="absolute -top-8 right-0 text-xs font-medium text-emerald-400 bg-emerald-950/80 px-2 py-1 rounded border border-emerald-500/20 animate-in fade-in slide-in-from-bottom-2">
                                                        Copied!
                                                    </div>
                                                )}
                                            </div>

                                            <button
                                                onClick={() => setNewPassword(null)}
                                                className="w-full py-3 rounded-xl btn-emerald font-semibold shadow-lg shadow-emerald-500/20"
                                            >
                                                Done
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {error && (
                                    <div className="flex items-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20 mb-6 animate-in">
                                        <span className="text-red-400 text-sm">{error}</span>
                                    </div>
                                )}

                                <div className="grid gap-6 md:grid-cols-2">
                                    {/* Client Info Card */}
                                    <div className="glass-card rounded-xl p-6 animate-in delay-1 space-y-6">
                                        <div className="flex items-center justify-between border-b border-white/5 pb-4">
                                            <h2 className="text-lg font-semibold text-white">Client Information</h2>
                                            {!isEditing && (
                                                <button
                                                    onClick={() => setIsEditing(true)}
                                                    className="text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
                                                >
                                                    Edit Details
                                                </button>
                                            )}
                                        </div>

                                        {isEditing ? (
                                            <div className="space-y-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-slate-300 mb-2">Company Name</label>
                                                    <input
                                                        value={editForm.company_name}
                                                        onChange={(e) => setEditForm(prev => ({ ...prev, company_name: e.target.value }))}
                                                        className="w-full px-4 py-2.5 rounded-lg input-dark bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-slate-300 mb-2">Owner Name</label>
                                                    <input
                                                        value={editForm.owner_name}
                                                        onChange={(e) => setEditForm(prev => ({ ...prev, owner_name: e.target.value }))}
                                                        className="w-full px-4 py-2.5 rounded-lg input-dark bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-slate-300 mb-2">Owner Email</label>
                                                    <input
                                                        value={editForm.owner_email}
                                                        onChange={(e) => setEditForm(prev => ({ ...prev, owner_email: e.target.value }))}
                                                        className="w-full px-4 py-2.5 rounded-lg input-dark bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-slate-300 mb-2">Monthly Quota</label>
                                                    <input
                                                        type="number"
                                                        value={editForm.monthly_message_quota}
                                                        onChange={(e) => setEditForm(prev => ({ ...prev, monthly_message_quota: parseInt(e.target.value) || 0 }))}
                                                        className="w-full px-4 py-2.5 rounded-lg input-dark bg-black/40 border border-white/10 text-white focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
                                                    />
                                                </div>
                                                <div className="flex gap-2 pt-2">
                                                    <button
                                                        onClick={() => setIsEditing(false)}
                                                        className="flex-1 py-2 rounded-lg text-sm font-medium bg-white/5 hover:bg-white/10 text-slate-300 transition-colors border border-white/5"
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        onClick={handleSave}
                                                        disabled={isSaving}
                                                        className="flex-1 py-2 rounded-lg text-sm font-medium btn-emerald"
                                                    >
                                                        {isSaving ? 'Saving...' : 'Save Changes'}
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                                                    <span className="text-slate-400 text-sm">Status</span>
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${client?.is_active
                                                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                                                        : 'bg-slate-500/15 text-slate-400 border border-slate-500/20'
                                                        }`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${client?.is_active ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                                                        {client?.is_active ? 'Active' : 'Disabled'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                                                    <span className="text-slate-400 text-sm">Date Created</span>
                                                    <span className="text-white font-medium">
                                                        {client?.created_at && new Date(client.created_at).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                                                    <span className="text-slate-400 text-sm">Owner Name</span>
                                                    <span className="text-white font-medium">
                                                        {/* Use backend field or try to find in team members as fallback */}
                                                        {(client as any)?.owner_name || client?.team_members?.find(m => m.role === 'owner')?.name || '—'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                                                    <span className="text-slate-400 text-sm">Owner Email</span>
                                                    <span className="text-white font-medium">
                                                        {/* Use backend field or try to find in team members as fallback */}
                                                        {(client as any)?.owner_email || client?.team_members?.find(m => m.role === 'owner')?.email || '—'}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Quota Card */}
                                    <div className="glass-card rounded-xl p-6 animate-in delay-2 space-y-6">
                                        <div className="border-b border-white/5 pb-4">
                                            <h2 className="text-lg font-semibold text-white">Message Quota</h2>
                                        </div>

                                        <div>
                                            <div className="flex justify-between text-sm mb-3">
                                                <span className="text-slate-400">Usage this month</span>
                                                <span className="text-white font-medium">
                                                    {client?.current_month_usage} / {client?.monthly_message_quota}
                                                </span>
                                            </div>

                                            <div className="w-full bg-black/40 rounded-full h-3 mb-2 border border-white/5">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-500 ${(client?.quota_percentage || 0) > 80 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]' :
                                                        (client?.quota_percentage || 0) > 50 ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.4)]' :
                                                            'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                                                        }`}
                                                    style={{ width: `${Math.min(client?.quota_percentage || 0, 100)}%` }}
                                                />
                                            </div>
                                            <p className="text-xs text-slate-500 text-right">
                                                {client?.quota_percentage?.toFixed(1)}% used
                                            </p>
                                        </div>

                                        <div className="p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                                            <div className="flex gap-3">
                                                <div className="p-2 rounded bg-emerald-500/10 text-emerald-400">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-emerald-200 font-medium">Next Reset</p>
                                                    <p className="text-xs text-emerald-400/70 mt-0.5">
                                                        Quota resets on {client?.quota_reset_date ? new Date(client.quota_reset_date).toLocaleDateString() : 'the 1st of next month'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Team Members */}
                                <div className="glass-card rounded-xl overflow-hidden mt-6 animate-in delay-3">
                                    <div className="p-6 border-b border-white/5 flex justify-between items-center">
                                        <h2 className="text-lg font-semibold text-white">
                                            Team Members <span className="bg-white/10 text-slate-300 text-xs px-2 py-0.5 rounded ml-2 text-center min-w-[20px]">{client?.team_members?.length || 0}</span>
                                        </h2>
                                    </div>

                                    {client?.team_members && client.team_members.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <table className="w-full">
                                                <thead>
                                                    <tr className="border-b border-white/5 bg-white/5">
                                                        <th className="text-left py-3 px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">Name</th>
                                                        <th className="text-left py-3 px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</th>
                                                        <th className="text-left py-3 px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">Role</th>
                                                        <th className="text-left py-3 px-6 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                                                        <th className="text-left py-3 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Last Login</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {client.team_members.map((member) => (
                                                        <tr key={member.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                                                            <td className="py-4 px-6 text-white font-medium">{member.name || '—'}</td>
                                                            <td className="py-4 px-6 text-slate-400">{member.email}</td>
                                                            <td className="py-4 px-6">
                                                                <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${member.role === 'owner' ? 'bg-purple-500/15 text-purple-400 border border-purple-500/20' :
                                                                    member.role === 'manager' ? 'bg-blue-500/15 text-blue-400 border border-blue-500/20' :
                                                                        'bg-slate-500/15 text-slate-400 border border-slate-500/20'
                                                                    }`}>
                                                                    {member.role}
                                                                </span>
                                                            </td>
                                                            <td className="py-4 px-6">
                                                                <span className={`text-xs font-medium ${member.is_active ? 'text-emerald-400' : 'text-red-400'}`}>
                                                                    {member.is_active ? 'Active' : 'Inactive'}
                                                                </span>
                                                            </td>
                                                            <td className="py-4 px-6 text-slate-500 text-sm">
                                                                {member.last_login
                                                                    ? new Date(member.last_login).toLocaleDateString()
                                                                    : 'Never'
                                                                }
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="text-slate-500 text-center py-12">
                                            <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-3">
                                                <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                                </svg>
                                            </div>
                                            No team members found
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </main>
                </SidebarInset>
            </div>
        </SidebarProvider>
    );
}
