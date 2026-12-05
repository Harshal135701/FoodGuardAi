/**
 * Enterprise API Client Scaffold for future Node.js / Express + PostgreSQL integration.
 * Currently simulated by FoodGuardService using frontend state; swap USE_LIVE_API to true
 * and configure VITE_API_BASE_URL when connecting the Express backend.
 */

export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1',
  useLiveApi: false,
  timeoutMs: 10000,
};

export interface ApiResponse<T> {
  data: T;
  status: number;
  timestamp: string;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_CONFIG.timeoutMs);

  try {
    const response = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`API Error ${response.status}: ${response.statusText}`);
    }

    const data = (await response.json()) as T;
    return {
      data,
      status: response.status,
      timestamp: new Date().toISOString(),
    };
  } finally {
    clearTimeout(timeout);
  }
}
