const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('token');
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: { ...headers, ...options?.headers },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

export const api = {
  // Auth
  login: (email: string, password: string) => 
    request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (email: string, password: string, role?: string) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, role }),
    }),

  getMe: () => request<{ user: User }>('/auth/me'),

  // Keys
  getKeys: () => request<{ keys: ApiKey[] }>('/keys'),
  
  addKey: (provider: string, key: string, name?: string) =>
    request('/keys', {
      method: 'POST',
      body: JSON.stringify({ provider, key, name }),
    }),

  deleteKey: (id: string) =>
    request(`/keys/${id}`, { method: 'DELETE' }),

  rotateKey: (id: string, newKey: string) =>
    request(`/keys/${id}/rotate`, {
      method: 'POST',
      body: JSON.stringify({ newKey }),
    }),

  // Analytics
  getOverview: () => request('/analytics/overview'),
  getUsage: (days?: number) => request(`/analytics/usage?days=${days || 30}`),
  getProviders: () => request('/analytics/providers'),
  getAuditLogs: () => request('/analytics/audit-logs'),

  // Users (Admin)
  getUsers: () => request('/users'),
  updateUserRole: (id: string, role: string) =>
    request(`/users/${id}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    }),
  deleteUser: (id: string) =>
    request(`/users/${id}`, { method: 'DELETE' }),
};

// Types
export interface User {
  id: number;
  email: string;
  role: 'admin' | 'user' | 'viewer';
  createdAt: string;
}

export interface ApiKey {
  id: string;
  userId: number;
  provider: string;
  keyPrefix: string;
  name?: string;
  isActive: boolean;
  createdAt: string;
  lastUsed?: string;
}

export interface UsageData {
  date: string;
  totalPrompt: number;
  totalCompletion: number;
  totalTokens: number;
}
