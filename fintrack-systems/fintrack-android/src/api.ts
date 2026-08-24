import { AgentProfile, AttendanceRecord, TaskItem } from './types';
import { GpsTelemetry } from './services/gpsQueue';
import { Capacitor, CapacitorHttp } from '@capacitor/core';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

interface MobileBootstrapResponse {
  profile: AgentProfile;
  tasks: TaskItem[];
  attendance: AttendanceRecord;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  if (Capacitor.isNativePlatform()) {
    const response = await CapacitorHttp.request({
      url: `${API_BASE_URL}${path}`,
      method: options?.method || 'GET',
      headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) } as Record<string, string>,
      data: options?.body ? JSON.parse(String(options.body)) : undefined,
    });
    if (!response || !response.status || response.status < 200 || response.status >= 300) {
      throw new Error(`Backend request failed: ${response?.status}`);
    }
    return response.data as T;
  }
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options
  });
  if (!response.ok) throw new Error(`Backend request failed: ${response.status}`);
  return response.json() as Promise<T>;
}

export const mobileApi = {
  login: (employeeId: string, password: string) => request<MobileBootstrapResponse & { accessToken: string }>('/mobile/login', { method: 'POST', body: JSON.stringify({ employeeId: employeeId.trim(), password }) }),
  bootstrap: (employeeId: string) => request<MobileBootstrapResponse>(`/mobile/bootstrap?employee_id=${encodeURIComponent(employeeId)}`),
  updateTask: (taskId: string, payload: Partial<TaskItem>) => request<TaskItem>(`/mobile/tasks/${encodeURIComponent(taskId)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  checkIn: (payload: { employeeId: string; latitude?: number; longitude?: number; batteryPercent?: number; batterySource?: 'device' | 'desktop-test'; recordedAt: string }) => request<AttendanceRecord>('/mobile/attendance/check-in', { method: 'POST', body: JSON.stringify(payload) }),
  checkOut: (payload: { employeeId: string; latitude?: number; longitude?: number; batteryPercent?: number; batterySource?: 'device' | 'desktop-test'; recordedAt: string }) => request<AttendanceRecord>('/mobile/attendance/check-out', { method: 'POST', body: JSON.stringify(payload) }),
  recordGps: (payload: GpsTelemetry) => request('/mobile/gps', { method: 'POST', body: JSON.stringify(payload) })
};
