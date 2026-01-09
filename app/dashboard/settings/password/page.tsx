'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRequireAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

export default function PasswordChangePage() {
    const auth = useRequireAuth(false);
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState({
        current_password: '',
        new_password: '',
        confirm_password: '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.new_password !== formData.confirm_password) {
            setError('New passwords do not match');
            return;
        }

        if (formData.new_password.length < 8) {
            setError('New password must be at least 8 characters');
            return;
        }

        try {
            setIsLoading(true);
            await api.post('/auth/change-password/', formData);
            setSuccess(true);
            setFormData({
                current_password: '',
                new_password: '',
                confirm_password: '',
            });
        } catch (err: any) {
            setError(err.message || 'Failed to change password');
        } finally {
            setIsLoading(false);
        }
    };

    if (auth.isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-stone-950">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="mb-8">
                <Button
                    variant="ghost"
                    onClick={() => router.back()}
                    className="-ml-4 mb-4 text-slate-400 hover:text-white hover:bg-white/5"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Settings
                </Button>
                <h1 className="text-3xl font-bold text-white tracking-tight" style={{ fontFamily: 'Sora, sans-serif' }}>Change Password</h1>
                <p className="text-slate-400 mt-1">Update your account password</p>
            </div>

            {success && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-xl mb-6 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                    <p>Password updated successfully!</p>
                </div>
            )}

            <div className="glass-card rounded-2xl p-6">
                <h2 className="text-lg font-bold text-white mb-1" style={{ fontFamily: 'Sora, sans-serif' }}>New Password</h2>
                <p className="text-sm text-slate-400 mb-6">
                    Choose a strong password with at least 8 characters
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="current_password" className="text-slate-300">Current Password</Label>
                        <Input
                            id="current_password"
                            type="password"
                            value={formData.current_password}
                            onChange={(e) => setFormData(prev => ({ ...prev, current_password: e.target.value }))}
                            required
                            className="bg-black/20 border-white/10 text-white placeholder:text-slate-500 focus:border-emerald-500/50"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="new_password" className="text-slate-300">New Password</Label>
                        <Input
                            id="new_password"
                            type="password"
                            value={formData.new_password}
                            onChange={(e) => setFormData(prev => ({ ...prev, new_password: e.target.value }))}
                            required
                            minLength={8}
                            className="bg-black/20 border-white/10 text-white placeholder:text-slate-500 focus:border-emerald-500/50"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="confirm_password" className="text-slate-300">Confirm New Password</Label>
                        <Input
                            id="confirm_password"
                            type="password"
                            value={formData.confirm_password}
                            onChange={(e) => setFormData(prev => ({ ...prev, confirm_password: e.target.value }))}
                            required
                            className="bg-black/20 border-white/10 text-white placeholder:text-slate-500 focus:border-emerald-500/50"
                        />
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl flex items-center gap-3">
                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                            <p>{error}</p>
                        </div>
                    )}

                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white mt-4"
                    >
                        {isLoading ? 'Updating...' : 'Update Password'}
                    </Button>
                </form>
            </div>
        </div>
    );
}
