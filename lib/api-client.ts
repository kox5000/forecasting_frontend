import { toast } from 'sonner';
import { getHttpErrorMessage } from '@/lib/error-handler';

const API_BASE_URL =  'https://forecastingbackend-production.up.railway.app/api';

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;
  status?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
  };
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor() {
    this.baseUrl = API_BASE_URL;
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
    }
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  getToken() {
    return this.token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<{ success: boolean; data?: T; error?: string; status: number }> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        cache: 'no-store',
      });

      const isJson = response.headers.get('content-type')?.includes('application/json');
      const body = isJson ? await response.json() : await response.text();

      if (!response.ok) {
        if (response.status === 401) {
          this.clearToken();
          if (typeof window !== 'undefined') {
            localStorage.removeItem('auth_user');
            toast.error('Session expired. Please log in again.', {
              duration: 5000,
            });
           
          }
        }

        if (response.status === 403) {
          if (typeof window !== 'undefined') {
            window.location.href = '/forbidden';
          }
        }

        const errorMessage =
          body?.message ||
          body?.error ||
          getHttpErrorMessage(response.status);
        
        return {
          success: false,
          error: errorMessage,
          status: response.status,
        };
      }

      return {
        success: true,
        data: body as T,
        status: response.status,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Network error';
      return {
        success: false,
        error: errorMessage,
        status: 0,
      };
    }
  }

  async get<T>(endpoint: string): Promise<{ success: boolean; data?: T; error?: string }> {
    return this.request<T>(endpoint, {
      method: 'GET',
    });
  }

  async post<T>(
    endpoint: string,
    data?: any
  ): Promise<{ success: boolean; data?: T; error?: string }> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(
    endpoint: string,
    data?: any
  ): Promise<{ success: boolean; data?: T; error?: string }> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<{ success: boolean; data?: T; error?: string }> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
    });
  }
}

export const apiClient = new ApiClient();

// Auth endpoints
export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post<{ user: any; token: string }>('/auth/login', {
      email,
      password,
    }),
  register: (name: string, email: string, password: string) =>
    apiClient.post<{ user: any; token: string }>('/auth/register', {
      name,
      email,
      password,
    }),
  logout: () => {
    apiClient.clearToken();
    return Promise.resolve();
  },
};

// Dashboard endpoints
export const dashboardApi = {
  getTotalSales: () =>
    apiClient.get<{ total_sales: number; currency: string }>('/dashboard/total-sales'),
  getSalesOverTime: async () => {
    const result = await apiClient.get<{
      sales_over_time: Array<{ date: string; total_revenue: string }>;
    }>('/dashboard/sales-over-time');

    if (!result.success || !result.data) {
      return {
        success: result.success,
        data: undefined,
        error: result.error,
      };
    }

    return {
      success: true,
      data: result.data.sales_over_time.map((item) => ({
        date: item.date,
        sales: Number(item.total_revenue),
      })),
    };
  },
  getTopProducts: () =>
    apiClient.get< { top_products: Array<{ name: string; total_revenue: number }> }>('/dashboard/top-products'),
  getMonthlyComparison: async () => {
    const result = await apiClient.get<{
      monthly_comparison: Array<{
        year?: number;
        month: number | string;
        total_revenue: number | string;
      }>;
    }>('/dashboard/monthly-comparison');

    if (!result.success || !result.data) {
      return {
        success: result.success,
        data: undefined,
        error: result.error,
      };
    }

    const rawItems = (result.data as any).monthly_comparison ?? result.data;

    if (!Array.isArray(rawItems)) {
      return {
        success: false,
        data: undefined,
        error: 'Invalid monthly comparison payload',
      };
    }

    const parseMonthKey = (item: any) => {
      if (item.month == null) {
        return '';
      }

      if (typeof item.month === 'string') {
        const raw = item.month.trim().replace(/\s*-\s*/g, '-');
        if (/^\d{4}-\d{1,2}$/.test(raw)) {
          return raw;
        }
        if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(raw)) {
          return raw.slice(0, 7);
        }
        if (/^\d{1,2}$/.test(raw) && item.year) {
          return `${item.year}-${String(Number(raw)).padStart(2, '0')}`;
        }
        return raw;
      }

      if (typeof item.month === 'number') {
        const year = item.year ?? new Date().getFullYear();
        return `${year}-${String(item.month).padStart(2, '0')}`;
      }

      return String(item.month).trim();
    };

    return {
      success: true,
      data: rawItems
        .map((item: any) => ({
          month: parseMonthKey(item),
          sortKey: parseMonthKey(item),
          sales: Number(item.total_revenue ?? item.totalRevenue ?? item.sales ?? 0),
        }))
        .sort((a, b) => String(a.sortKey).localeCompare(String(b.sortKey)))
        .map(({ month, sales }) => ({ month, sales })),
    };
  },
  getSalesGrowth: () =>
    apiClient.get<{ growth: number; percentage: number }>('/dashboard/sales-growth'),
  getTrends: () =>
    apiClient.get<{ trends: { trend: 'increasing' | 'decreasing' | 'stable' } }>('/dashboard/trends'),
  getAnomalies: () =>
    apiClient.get<{ anomalies:{anomalies: Array<{ date: string; value: number; anomaly: string }> }}>('/dashboard/anomalies'),
  getMovingAverage: (days: number = 7) =>
    apiClient.get<Array<{ date: string; average: number }>>(`/dashboard/7-day-moving-average`),
};

// Products endpoints
export const productsApi = {
  list: () =>
    apiClient.get<PaginatedResponse<any>>('/products'),
  create: (data: any) =>
    apiClient.post<any>('/products', data),
  update: (id: number, data: any) =>
    apiClient.put<any>(`/products/${id}`, data),
  delete: (id: number) =>
    apiClient.delete<any>(`/products/${id}`),
};

// Sales endpoints
export const salesApi = {
  list: () =>
    apiClient.get<PaginatedResponse<any>>('/sales'),
  create: (data: any) =>
    apiClient.post<any>('/sales', data),
  update: (id: number, data: any) =>
    apiClient.put<any>(`/sales/${id}`, data),
  delete: (id: number) =>
    apiClient.delete<any>(`/sales/${id}`),
};

// AI endpoints
export const aiApi = {
  forecast: (productId: number | null, data?: any) =>
    apiClient.post<{ forecast_id: string; status: string }>('/ai/forecast', {
      ...(productId && { product_id: productId }),
      ...data,
    }),
  getForecastStatus: (id: string) =>
    apiClient.get<{ status: 'pending' | 'processing' | 'completed' | 'failed'; result?: any }>(
      `/ai/forecast/${id}/status`
    ),
  getInsights: () =>
    apiClient.get<{status: 'pending' | 'processing' | 'completed' | 'failed'; insight_id: string }>('/ai/insights'),
  getInsightsStatus: (id: string) =>
    apiClient.get<{ status: 'pending' | 'processing' | 'completed' | 'failed'; result?: any }>(`/ai/insights/${id}/status`), 
  getRecommendations: () =>
    apiClient.get<
      Array<{
        id: string;
        title: string;
        description: string;
        priority: 'high' | 'medium' | 'low';
        action: string;
      }>
    >('/ai/recommendations'),
};
