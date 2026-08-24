import { ActivityFeedItem, Campaign, OperationalLog, Task, User } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export interface DashboardBootstrap {
  campaigns: Campaign[];
  users: User[];
  tasks: Task[];
  logs: OperationalLog[];
  activityFeed: ActivityFeedItem[];
  attendance: Array<{
    employeeId: string;
    loginAt?: string;
    logoutAt?: string;
    loginLocation?: string;
    logoutLocation?: string;
    loginLatitude?: string;
    loginLongitude?: string;
  }>;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options
  });
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const dashboardApi = {
  bootstrap: () => request<DashboardBootstrap>('/dashboard/bootstrap', { cache: 'no-store' }),
  createCampaign: (campaign: Campaign) => request<Campaign>('/dashboard/campaigns', { method: 'POST', body: JSON.stringify(campaign) }),
  createUser: (user: User) => request<User>('/dashboard/users', { method: 'POST', body: JSON.stringify(user) }),
  updateUser: (user: User) => request<User>(`/dashboard/users/${user.id}`, { method: 'PUT', body: JSON.stringify(user) }),
  deleteUser: (userId: string) => request<void>(`/dashboard/users/${userId}`, { method: 'DELETE' }),
  createTask: (task: Task) => request<Task>('/dashboard/tasks', { method: 'POST', body: JSON.stringify(task) }),
  updateTask: (task: Task) => request<Task>(`/dashboard/tasks/${task.id}`, { method: 'PUT', body: JSON.stringify(task) }),
  deleteTask: (taskId: string) => request<void>(`/dashboard/tasks/${taskId}`, { method: 'DELETE' })
};
