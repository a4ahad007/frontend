
"use client";

import { useEffect, useState } from 'react';
import { ClientSidebar } from '@/components/client-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { useRequireAuth } from '@/lib/auth';

interface UserInfo {
    name: string;
    email: string;
    role: string;
    client?: {
        company_name: string;
    };
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const auth = useRequireAuth(false);
    const [userInfo, setUserInfo] = useState<UserInfo | null>(null);

    useEffect(() => {
        // Decode JWT to get user info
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

    if (auth.isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-stone-950">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <SidebarProvider defaultOpen={true}>
            <div className="flex min-h-screen w-full bg-emerald-glow text-slate-200 font-sans">
                <ClientSidebar companyName={userInfo?.client?.company_name} />

                <SidebarInset className="bg-transparent flex flex-col min-w-0">
                    <main className="flex-1 p-8 overflow-y-auto">
                        <div className="max-w-7xl mx-auto w-full md:pr-8">
                            {children}
                        </div>
                    </main>
                </SidebarInset>
            </div>
        </SidebarProvider>
    );
}
