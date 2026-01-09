// API base URL
// API base URL
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

// Get access token from localStorage
function getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return sessionStorage.getItem('accessToken');
}

function getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return sessionStorage.getItem('refreshToken');
}

// Token refresh state
let isRefreshing = false;
let failedQueue: Array<{
    resolve: (token: string) => void;
    reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token!);
        }
    });
    failedQueue = [];
};

// API fetch wrapper with authentication
export async function apiFetch<T>(
    endpoint: string,
    options: RequestInit = {},
    returnBlob: boolean = false
): Promise<T> {
    const token = getAccessToken();

    // Check if body is FormData - don't set Content-Type, let browser handle it
    const isFormData = options.body instanceof FormData;

    const headers: HeadersInit = {
        // Only set Content-Type for non-FormData requests
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...options.headers,
    };

    if (token) {
        (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    // Handle 401 Unauthorized (Token Expired)
    if (response.status === 401) {
        if (typeof window === 'undefined') {
            throw new Error('Session expired');
        }

        const refreshToken = getRefreshToken();

        // If no refresh token or we are already on the login page, fail
        if (!refreshToken) {
            sessionStorage.removeItem('accessToken');
            sessionStorage.removeItem('refreshToken');
            window.location.href = '/admin/login';
            throw new Error('Session expired');
        }

        // If already refreshing, queue this request
        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                failedQueue.push({ resolve, reject });
            }).then(token => {
                (options.headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
                return apiFetch<T>(endpoint, options, returnBlob);
            });
        }

        isRefreshing = true;

        try {
            // Attempt to refresh token
            const refreshResponse = await fetch(`${API_URL}/token/refresh/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh: refreshToken }),
            });

            if (!refreshResponse.ok) {
                throw new Error('Refresh failed');
            }

            const data = await refreshResponse.json();
            const newAccessToken = data.access;

            sessionStorage.setItem('accessToken', newAccessToken);
            if (data.refresh) {
                sessionStorage.setItem('refreshToken', data.refresh);
            }

            processQueue(null, newAccessToken);

            // Retry original request
            (headers as Record<string, string>)['Authorization'] = `Bearer ${newAccessToken}`;
            const retryResponse = await fetch(`${API_URL}${endpoint}`, {
                ...options,
                headers,
            });

            if (!retryResponse.ok) {
                const error = await retryResponse.json().catch(() => ({ detail: 'An error occurred' }));
                throw new Error(error.detail || error.message || 'Request failed');
            }

            return retryResponse.json();

        } catch (err) {
            processQueue(err, null);
            sessionStorage.removeItem('accessToken');
            sessionStorage.removeItem('refreshToken');
            window.location.href = '/admin/login';
            throw new Error('Session expired');
        } finally {
            isRefreshing = false;
        }
    }

    // Handle 204 No Content (successful DELETE with no body)
    if (response.status === 204) {
        return undefined as T;
    }

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
        throw new Error(error.detail || error.message || 'Request failed');
    }

    if (returnBlob) {
        return response.blob() as unknown as T;
    }

    return response.json();
}

// Convenience methods
export const api = {
    get: <T>(endpoint: string) => apiFetch<T>(endpoint),

    post: <T>(endpoint: string, data: unknown) =>
        apiFetch<T>(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
        }),

    patch: <T>(endpoint: string, data: unknown) =>
        apiFetch<T>(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(data),
        }),

    delete: <T>(endpoint: string) =>
        apiFetch<T>(endpoint, { method: 'DELETE' }),
};

// Types
export interface Client {
    id: string;
    company_name: string;
    is_active: boolean;
    monthly_message_quota: number;
    current_month_usage: number;
    quota_percentage: number;
    team_count?: number;
    owner_email?: string;
    created_at: string;
}

export interface ClientDetail extends Client {
    quota_reset_date: string | null;
    team_members: TeamMember[];
}

export interface TeamMember {
    id: string;
    email: string;
    name: string;
    role: 'owner' | 'manager' | 'viewer';
    is_active: boolean;
    last_login: string | null;
    date_joined: string;
}

export interface CreateClientResponse extends ClientDetail {
    owner_email: string;
    generated_password: string;
    message: string;
}

export interface AdminStats {
    total_clients: number;
    active_clients: number;
    inactive_clients: number;
    total_messages_this_month: number;
    clients_near_quota: number;
}
