'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRequireAuth } from '@/lib/auth';
import {
    Store,
    RefreshCw,
    CheckCircle,
    XCircle,
    AlertCircle,
    Eye,
    EyeOff,
    Loader2,
    ExternalLink,
    Key,
    Link2,
    Shield,
} from 'lucide-react';

interface StoreData {
    id: string;
    store_name: string;
    shopify_store_url: string;
    is_connected: boolean;
    last_sync_at: string | null;
    access_token_preview?: string;
    stats: {
        orders_count: number;
        customers_count: number;
        products_count: number;
    };
}

interface UserInfo {
    client?: {
        company_name: string;
    };
}

// Wrapper component to handle Suspense for useSearchParams
export default function ShopifySetupPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen bg-stone-950">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            </div>
        }>
            <ShopifySetupContent />
        </Suspense>
    );
}

function ShopifySetupContent() {
    const auth = useRequireAuth(false);
    const searchParams = useSearchParams();
    const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
    const [stores, setStores] = useState<StoreData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isConnecting, setIsConnecting] = useState(false);
    const [showSecrets, setShowSecrets] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        store_name: '',
        shopify_store_url: '',
        client_id: '',
        client_secret: '',
    });

    // API_BASE should NOT have /api suffix since we add it in fetch calls
    const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, '') || 'http://localhost:8000';

    useEffect(() => {
        const token = sessionStorage.getItem('accessToken');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                setUserInfo({
                    client: payload.company_name ? { company_name: payload.company_name } : undefined,
                });
            } catch { }
        }
        fetchStoreStatus();

        // Check for OAuth callback status
        const connected = searchParams.get('connected');
        const oauthError = searchParams.get('error');

        if (connected === 'true') {
            setSuccessMessage('Successfully connected to Shopify! Your store is now syncing.');
        } else if (oauthError) {
            const errorMessages: Record<string, string> = {
                missing_params: 'OAuth callback missing required parameters.',
                invalid_state: 'Invalid OAuth state. Please try connecting again.',
                shop_mismatch: 'Store mismatch detected. Please try again.',
                token_exchange_failed: 'Failed to exchange authorization code. Please try again.',
                no_access_token: 'No access token received from Shopify.',
            };
            setError(errorMessages[oauthError] || 'OAuth authorization failed. Please try again.');
        }
    }, [searchParams]);

    const fetchStoreStatus = async () => {
        try {
            const token = sessionStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE}/api/store/status/`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (response.ok) {
                const data = await response.json();
                setStores(data.stores || []);
            }
        } catch (err) {
            console.error('Failed to fetch store status:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setError(null);
        setSuccessMessage(null);
    };

    const handleConnectWithShopify = async () => {
        // Validate form
        if (!formData.store_name || !formData.shopify_store_url || !formData.client_id || !formData.client_secret) {
            setError('Please fill in all fields.');
            return;
        }

        setIsConnecting(true);
        setError(null);

        try {
            const token = sessionStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE}/api/oauth/shopify/initiate/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();
            if (response.ok && data.success) {
                // Redirect to Shopify authorization
                window.location.href = data.authorization_url;
            } else {
                setError(data.error || 'Failed to initiate OAuth. Please try again.');
                setIsConnecting(false);
            }
        } catch {
            setError('Network error. Please try again.');
            setIsConnecting(false);
        }
    };

    const handleSyncOrders = async (storeId: string) => {
        try {
            const token = sessionStorage.getItem('accessToken');
            await fetch(`${API_BASE}/api/store/sync-orders/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ store_id: storeId }),
            });
            setSuccessMessage('Order sync initiated. Check back in a few moments.');
        } catch (err) {
            console.error('Failed to sync orders:', err);
        }
    };

    const handleDisconnect = async (storeId: string) => {
        if (!confirm('Are you sure you want to disconnect this store?')) return;

        try {
            const token = sessionStorage.getItem('accessToken');
            const response = await fetch(`${API_BASE}/api/store/disconnect/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ store_id: storeId }),
            });

            if (response.ok) {
                setSuccessMessage('Store disconnected successfully.');
                fetchStoreStatus();
            }
        } catch (err) {
            console.error('Failed to disconnect store:', err);
        }
    };

    if (auth.isLoading || isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-stone-950">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    const connectedStore = stores.find(s => s.is_connected);

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3" style={{ fontFamily: 'Sora, sans-serif' }}>
                    <Store className="w-8 h-8 text-emerald-400" />
                    Shopify Integration
                </h1>
                <p className="text-slate-400 mt-1">
                    Connect your Shopify store to sync orders and send automated WhatsApp messages.
                </p>
            </div>

            {/* Success/Error Messages */}
            {successMessage && (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 animate-in fade-in">
                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                    <p className="text-emerald-300">{successMessage}</p>
                </div>
            )}

            {error && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-3 animate-in fade-in">
                    <XCircle className="w-5 h-5 text-red-400" />
                    <p className="text-red-300">{error}</p>
                </div>
            )}

            {/* Connected Store Card */}
            {connectedStore && (
                <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-2xl">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center border border-emerald-500/30">
                                <Store className="w-6 h-6 text-emerald-400" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>{connectedStore.store_name}</h3>
                                <p className="text-slate-400 text-sm">{connectedStore.shopify_store_url}</p>
                            </div>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-sm font-medium border border-emerald-500/30">
                            <CheckCircle className="w-4 h-4" />
                            Connected
                        </span>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 mt-6">
                        <div className="bg-black/40 rounded-xl p-4 border border-white/5">
                            <p className="text-slate-400 text-sm">Orders Synced</p>
                            <p className="text-2xl font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>{connectedStore.stats.orders_count.toLocaleString()}</p>
                        </div>
                        <div className="bg-black/40 rounded-xl p-4 border border-white/5">
                            <p className="text-slate-400 text-sm">Customers</p>
                            <p className="text-2xl font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>{connectedStore.stats.customers_count.toLocaleString()}</p>
                        </div>
                        <div className="bg-black/40 rounded-xl p-4 border border-white/5">
                            <p className="text-slate-400 text-sm">Products</p>
                            <p className="text-2xl font-bold text-white" style={{ fontFamily: 'Sora, sans-serif' }}>{connectedStore.stats.products_count.toLocaleString()}</p>
                        </div>
                    </div>

                    {/* Access Token Display */}
                    <div className="mt-6 p-4 bg-black/40 rounded-xl border border-white/5">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-medium text-slate-300 flex items-center gap-2">
                                <Key className="w-4 h-4 text-emerald-400" />
                                Admin API Access Token
                            </p>
                            <span className="text-xs text-slate-500">Obtained via OAuth</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <code className="flex-1 bg-black/60 px-3 py-2 rounded-lg text-sm text-emerald-300 font-mono border border-white/5">
                                {showSecrets ? 'shpat_••••••••••••••••••••••••••••••••' : '••••••••••••••••••••••••••••••••••••••••'}
                            </code>
                            <button
                                onClick={() => setShowSecrets(!showSecrets)}
                                className="p-2 text-slate-400 hover:text-white transition-colors"
                            >
                                {showSecrets ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                        <p className="text-xs text-slate-500 mt-2">
                            Token is securely encrypted and stored. For security, the full token is not displayed.
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="mt-6 flex items-center justify-between">
                        <p className="text-slate-400 text-sm">
                            Last synced: {connectedStore.last_sync_at ? new Date(connectedStore.last_sync_at).toLocaleString() : 'Never'}
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => handleSyncOrders(connectedStore.id)}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-emerald-400 rounded-xl text-sm font-medium transition-all border border-white/10 hover:border-emerald-500/30"
                            >
                                <RefreshCw className="w-4 h-4" />
                                Sync Now
                            </button>
                            <button
                                onClick={() => handleDisconnect(connectedStore.id)}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl text-sm font-medium transition-all border border-red-500/20 hover:border-red-500/30"
                            >
                                <XCircle className="w-4 h-4" />
                                Disconnect
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Connection Form */}
            {!connectedStore && (
                <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 shadow-2xl">
                    <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2" style={{ fontFamily: 'Sora, sans-serif' }}>
                        <Link2 className="w-5 h-5 text-emerald-400" />
                        Connect Your Shopify Store
                    </h2>

                    <div className="space-y-5">
                        {/* Store Name */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Store Name</label>
                            <input
                                type="text"
                                name="store_name"
                                value={formData.store_name}
                                onChange={handleChange}
                                placeholder="My Awesome Store"
                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none transition-all"
                            />
                        </div>

                        {/* Store URL */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Shopify Store URL</label>
                            <input
                                type="text"
                                name="shopify_store_url"
                                value={formData.shopify_store_url}
                                onChange={handleChange}
                                placeholder="mystore.myshopify.com"
                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none transition-all"
                            />
                        </div>

                        {/* Client ID */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                                <Shield className="w-4 h-4 text-emerald-400" />
                                Client ID
                            </label>
                            <input
                                type={showSecrets ? 'text' : 'password'}
                                name="client_id"
                                value={formData.client_id}
                                onChange={handleChange}
                                placeholder="Enter your Client ID from Shopify"
                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none transition-all"
                            />
                        </div>

                        {/* Client Secret */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                                <Key className="w-4 h-4 text-emerald-400" />
                                Client Secret
                            </label>
                            <div className="relative">
                                <input
                                    type={showSecrets ? 'text' : 'password'}
                                    name="client_secret"
                                    value={formData.client_secret}
                                    onChange={handleChange}
                                    placeholder="Enter your Client Secret from Shopify"
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 pr-12 text-white placeholder-slate-500 focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowSecrets(!showSecrets)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                                >
                                    {showSecrets ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowSecrets(!showSecrets)}
                            className="text-sm text-slate-400 hover:text-emerald-400 transition-colors"
                        >
                            {showSecrets ? 'Hide' : 'Show'} sensitive values
                        </button>

                        {/* Connect Button */}
                        <div className="pt-4">
                            <button
                                onClick={handleConnectWithShopify}
                                disabled={isConnecting || !formData.store_name || !formData.shopify_store_url || !formData.client_id || !formData.client_secret}
                                className="w-full px-6 py-4 bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-500/30 disabled:text-emerald-300/50 text-white rounded-xl font-semibold transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] disabled:shadow-none flex items-center justify-center gap-3"
                            >
                                {isConnecting ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Connecting...
                                    </>
                                ) : (
                                    <>
                                        <ExternalLink className="w-5 h-5" />
                                        Connect with Shopify
                                    </>
                                )}
                            </button>
                            <p className="text-xs text-slate-500 text-center mt-3">
                                You&apos;ll be redirected to Shopify to authorize the connection.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Help Section */}
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-2xl">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2" style={{ fontFamily: 'Sora, sans-serif' }}>
                    <AlertCircle className="w-5 h-5 text-emerald-400" />
                    How to Get Your Shopify Credentials
                </h3>
                <ol className="space-y-3 text-slate-300 text-sm">
                    {[
                        'Go to partners.shopify.com → Apps → Create app (or select existing app)',
                        'In your app, go to Configuration → URLs and set the Redirect URI',
                        'Navigate to API credentials to find your Client ID and Client Secret',
                        'Configure scopes: read_orders, read_products, read_customers, read_fulfillments',
                    ].map((text, i) => (
                        <li key={i} className="flex gap-3">
                            <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-medium shrink-0 border border-emerald-500/30">{i + 1}</span>
                            <span>{text}</span>
                        </li>
                    ))}
                </ol>

                <div className="mt-4 p-4 bg-black/40 rounded-xl border border-white/5">
                    <p className="text-sm text-slate-300">
                        <span className="text-emerald-400 font-medium">Redirect URI:</span>
                    </p>
                    <code className="text-xs text-emerald-300 font-mono block mt-1 break-all">
                        https://intermastoid-shanel-uncoroneted.ngrok-free.dev/api/oauth/shopify/callback/
                    </code>
                </div>
            </div>
        </div>
    );
}
