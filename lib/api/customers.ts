
import { api, apiFetch } from '../api';

export interface Customer {
  id: string;
  platform: 'Shopify' | 'TikTok' | 'Facebook' | 'Instagram' | 'Manual' | 'Other';
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  country_code: string;
  total_orders: number;
  total_spent: string; // Decimal comes as string
  last_order_at: string | null;
  phone_verified: boolean;
  created_at: string;
  recent_orders?: OrderSummary[];
}

export interface OrderSummary {
  id: string;
  order_number: string;
  total_price: string;
  currency: string;
  financial_status: string;
  fulfillment_status: string | null;
  shopify_created_at: string;
}

export interface CustomerSegment {
  id: string;
  name: string;
  filters: Record<string, any>;
  customer_count: number;
  created_at: string;
}

export interface CustomerFilters {
  platform?: string[];
  country?: string;
  city?: string;
  total_spent_min?: number;
  total_spent_max?: number;
  total_orders_min?: number;
  total_orders_max?: number;
  name?: string;
  page?: number;
  // Data Quality Filters
  has_phone?: boolean;
  phone_verified?: boolean;
}

export const customerApi = {
  list: async (filters: CustomerFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.platform?.length) params.append('platform', filters.platform.join(','));
    if (filters.name) params.append('name', filters.name);
    if (filters.city) params.append('city', filters.city);
    if (filters.country) params.append('country', filters.country);
    if (filters.total_spent_min !== undefined) params.append('total_spent_min', filters.total_spent_min.toString());
    if (filters.total_spent_max !== undefined) params.append('total_spent_max', filters.total_spent_max.toString());
    if (filters.total_orders_min !== undefined) params.append('total_orders_min', filters.total_orders_min.toString());
    if (filters.total_orders_max !== undefined) params.append('total_orders_max', filters.total_orders_max.toString());
    if (filters.page) params.append('page', filters.page.toString());
    // Data Quality Filters
    if (filters.has_phone !== undefined) params.append('has_phone', String(filters.has_phone));
    if (filters.phone_verified !== undefined) params.append('phone_verified', String(filters.phone_verified));

    return api.get(`/customers/?${params.toString()}`);
  },

  get: async (id: string) => {
    return api.get<Customer>(`/customers/${id}/`);
  },

  segments: {
    list: async () => api.get<CustomerSegment[]>('/segments/'),
    create: async (data: { name: string, filters: any, store_id: string }) =>
      api.post<CustomerSegment>('/segments/', data),
    preview: async (data: { filters: any, store_id: string }) =>
      api.post<{ count: number }>('/segments/preview/', data),
    delete: async (id: string) => api.delete(`/segments/${id}/`),
    export: async (id: string) =>
      apiFetch<Blob>(`/segments/${id}/export/`, { method: 'GET' }, true),
  }
};
