'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface InvitationDetails {
    email: string;
    role: string;
    company_name: string;
    invited_by: string;
}

export default function InviteAcceptPage() {
    const params = useParams();
    const router = useRouter();
    const token = params.token as string;

    const [invitation, setInvitation] = useState<InvitationDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        password: '',
        confirmPassword: '',
    });

    useEffect(() => {
        validateToken();
    }, [token]);

    const validateToken = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/invite/validate/${token}/`);
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Invalid invitation');
            }

            setInvitation(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to validate invitation');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters');
            return;
        }

        try {
            setIsSubmitting(true);
            setError('');

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/invite/accept/${token}/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    password: formData.password,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || data.name || data.password || 'Failed to create account');
            }

            setSuccess(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create account');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
            </div>
        );
    }

    if (error && !invitation) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
                <Card className="w-full max-w-md mx-4 border-red-700/50 bg-slate-800/50">
                    <CardHeader>
                        <CardTitle className="text-red-400">Invalid Invitation</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-slate-300">{error}</p>
                        <Button
                            onClick={() => router.push('/login')}
                            className="mt-4 w-full"
                        >
                            Go to Login
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (success) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
                <Card className="w-full max-w-md mx-4 border-green-700/50 bg-slate-800/50">
                    <CardHeader>
                        <CardTitle className="text-green-400">✓ Account Created!</CardTitle>
                        <CardDescription className="text-slate-400">
                            Your account has been created successfully.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-slate-300 mb-4">
                            You can now log in with your email and password.
                        </p>
                        <Button
                            onClick={() => router.push('/login')}
                            className="w-full bg-green-600 hover:bg-green-700"
                        >
                            Go to Login
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12">
            <div className="w-full max-w-md px-4">
                {/* Logo */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        ShopSync Messenger
                    </h1>
                    <p className="text-slate-400 mt-2">Team Invitation</p>
                </div>

                <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
                    <CardHeader>
                        <CardTitle className="text-white">Join {invitation?.company_name}</CardTitle>
                        <CardDescription className="text-slate-400">
                            You&apos;ve been invited by {invitation?.invited_by} to join as a{' '}
                            <span className="capitalize font-medium text-slate-300">{invitation?.role}</span>
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <Label className="text-slate-200">Email</Label>
                                <Input
                                    type="email"
                                    value={invitation?.email || ''}
                                    disabled
                                    className="mt-1 bg-slate-700/50 border-slate-600 text-slate-300"
                                />
                            </div>

                            <div>
                                <Label className="text-slate-200">Your Name</Label>
                                <Input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                    placeholder="John Doe"
                                    required
                                    className="mt-1 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
                                />
                            </div>

                            <div>
                                <Label className="text-slate-200">Password</Label>
                                <Input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                                    placeholder="At least 8 characters"
                                    required
                                    minLength={8}
                                    className="mt-1 bg-slate-700/50 border-slate-600 text-white"
                                />
                            </div>

                            <div>
                                <Label className="text-slate-200">Confirm Password</Label>
                                <Input
                                    type="password"
                                    value={formData.confirmPassword}
                                    onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                    required
                                    className="mt-1 bg-slate-700/50 border-slate-600 text-white"
                                />
                            </div>

                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="w-full bg-blue-600 hover:bg-blue-700"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Creating Account...' : 'Create Account'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
