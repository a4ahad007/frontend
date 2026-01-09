'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AdminSidebar } from '@/components/admin-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { useRequireAuth } from '@/lib/auth';
import { api } from '@/lib/api';

export default function NewClientPage() {
    const auth = useRequireAuth(true);
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [createdClient, setCreatedClient] = useState<{
        company_name: string;
        owner_email: string;
        generated_password: string;
    } | null>(null);
    const [copied, setCopied] = useState(false);

    const [formData, setFormData] = useState({
        company_name: '',
        email: '',
        contact_person: '',
        monthly_message_quota: 1000,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await api.post<{
                company_name: string;
                owner_email: string;
                generated_password: string;
            }>('/admin/clients/', formData);
            setCreatedClient(response);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create client');
        } finally {
            setIsLoading(false);
        }
    };

    const copyCredentials = () => {
        if (!createdClient) return;
        const text = `Email: ${createdClient.owner_email}\nPassword: ${createdClient.generated_password}`;
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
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
                        <div className="absolute inset-0 gradient-mesh pointer-events-none opacity-50" />

                        <div className="relative z-10 p-8">
                            <div className="max-w-2xl mx-auto">
                                {/* Header */}
                                <div className="mb-8 animate-in">
                                    <Link
                                        href="/admin/clients"
                                        className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm mb-4"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                        </svg>
                                        Back to Clients
                                    </Link>
                                    <h1 className="text-3xl font-bold text-white tracking-tight" style={{ fontFamily: 'Sora, sans-serif' }}>
                                        New Client
                                    </h1>
                                    <p className="text-slate-400 mt-1">Create a new client account with owner access</p>
                                </div>

                                {createdClient ? (
                                    <div className="glass-card-heavy rounded-2xl p-8 animate-in">
                                        {/* Success State */}
                                        <div className="text-center mb-8">
                                            <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4 border border-emerald-500/30">
                                                <svg className="w-8 h-8 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                            </div>
                                            <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>
                                                Client Created Successfully!
                                            </h2>
                                            <p className="text-slate-400 mt-2">
                                                Share these credentials with the client owner
                                            </p>
                                        </div>

                                        {/* Credentials Card */}
                                        <div className="bg-black/40 rounded-xl p-6 border border-emerald-500/20 mb-6">
                                            <div className="flex items-center gap-2 text-amber-400 text-sm mb-4">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                                </svg>
                                                Copy these credentials now - the password won&apos;t be shown again
                                            </div>

                                            <div className="space-y-3">
                                                <div>
                                                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Company</p>
                                                    <p className="text-white font-medium">{createdClient.company_name}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Email</p>
                                                    <p className="text-white font-mono">{createdClient.owner_email}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Password</p>
                                                    <p className="text-emerald-400 font-mono text-lg">{createdClient.generated_password}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex gap-3">
                                            <button
                                                onClick={copyCredentials}
                                                className="flex-1 py-3 px-4 rounded-xl btn-emerald flex items-center justify-center gap-2"
                                            >
                                                {copied ? (
                                                    <>
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                        </svg>
                                                        Copied!
                                                    </>
                                                ) : (
                                                    <>
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                                        </svg>
                                                        Copy Credentials
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                onClick={() => router.push('/admin/clients')}
                                                className="px-6 py-3 rounded-xl font-semibold btn-ghost"
                                            >
                                                Done
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-8 animate-in delay-1 overflow-hidden">
                                        <div className="space-y-6">
                                            <div>
                                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                                    Company Name <span className="text-emerald-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.company_name}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, company_name: e.target.value }))}
                                                    placeholder="Acme Corp"
                                                    required
                                                    className="w-full px-4 py-3 rounded-xl input-dark"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                                    Owner Email <span className="text-emerald-500">*</span>
                                                </label>
                                                <input
                                                    type="email"
                                                    value={formData.email}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                                                    placeholder="owner@company.com"
                                                    required
                                                    className="w-full px-4 py-3 rounded-xl input-dark"
                                                />
                                                <p className="text-xs text-slate-500 mt-1.5">This will be the login email for the account owner</p>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                                    Contact Person
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.contact_person}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, contact_person: e.target.value }))}
                                                    placeholder="John Doe"
                                                    className="w-full px-4 py-3 rounded-xl input-dark"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                                    Monthly Message Quota
                                                </label>
                                                <input
                                                    type="number"
                                                    value={formData.monthly_message_quota}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, monthly_message_quota: parseInt(e.target.value) || 1000 }))}
                                                    min="100"
                                                    className="w-full px-4 py-3 rounded-xl input-dark"
                                                />
                                                <p className="text-xs text-slate-500 mt-1.5">Number of WhatsApp messages allowed per month</p>
                                            </div>

                                            {error && (
                                                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                                                    <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                    <span className="text-red-400 text-sm">{error}</span>
                                                </div>
                                            )}

                                            <div className="flex gap-3 pt-4">
                                                <button
                                                    type="button"
                                                    onClick={() => router.back()}
                                                    className="px-6 py-3 rounded-xl font-semibold btn-ghost"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    disabled={isLoading}
                                                    className="flex-1 py-3 px-4 rounded-xl btn-emerald flex items-center justify-center gap-2 disabled:opacity-50"
                                                >
                                                    {isLoading ? (
                                                        <>
                                                            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                            </svg>
                                                            Creating...
                                                        </>
                                                    ) : (
                                                        'Create Client'
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                )}
                            </div>
                        </div>
                    </main>
                </SidebarInset>
            </div>
        </SidebarProvider>
    );
}
