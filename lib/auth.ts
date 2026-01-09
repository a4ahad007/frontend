'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface AuthState {
    isAuthenticated: boolean;
    isLoading: boolean;
    isAdmin: boolean;
    userName: string | null;
}

export function useAuth(): AuthState {
    const [state, setState] = useState<AuthState>({
        isAuthenticated: false,
        isLoading: true,
        isAdmin: false,
        userName: null,
    });

    useEffect(() => {
        const token = sessionStorage.getItem('accessToken');
        if (token) {
            try {
                // Decode JWT payload
                const payload = JSON.parse(atob(token.split('.')[1]));
                setState({
                    isAuthenticated: true,
                    isLoading: false,
                    isAdmin: payload.is_admin || false,
                    userName: payload.name || null,
                });
            } catch {
                setState({
                    isAuthenticated: false,
                    isLoading: false,
                    isAdmin: false,
                    userName: null,
                });
            }
        } else {
            setState({
                isAuthenticated: false,
                isLoading: false,
                isAdmin: false,
                userName: null,
            });
        }
    }, []);

    return state;
}

export function useRequireAuth(requireAdmin = false): AuthState {
    const auth = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (!auth.isLoading) {
            if (!auth.isAuthenticated) {
                const loginPath = pathname?.startsWith('/admin') ? '/admin/login' : '/login';
                router.push(loginPath);
            } else if (requireAdmin && !auth.isAdmin) {
                router.push('/login');
            }
        }
    }, [auth.isLoading, auth.isAuthenticated, auth.isAdmin, requireAdmin, router, pathname]);

    return auth;
}

export function logout(): void {
    const isAdmin = sessionStorage.getItem('isAdmin') === 'true'; // You might need to store this or decode token
    // Better approach: check current path or decode token one last time
    const token = sessionStorage.getItem('accessToken');
    let isClientSide = true;

    if (token) {
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            if (payload.is_admin) isClientSide = false;
        } catch (e) { }
    }

    // Determine redirect based on current URL if token check fails/ambiguous
    if (window.location.pathname.startsWith('/admin')) {
        isClientSide = false;
    }

    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('isAdmin'); // Ensure we clean up everything

    if (isClientSide) {
        window.location.href = '/login';
    } else {
        window.location.href = '/admin/login';
    }
}
