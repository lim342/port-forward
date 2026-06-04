import axios from 'axios';
import type { ApiResponse, Tunnel, SystemInfo, TunnelForm } from '../types/tunnel';

const http = axios.create({ baseURL: '/api' });

async function request<T>(fn: () => Promise<{ data: ApiResponse<T> }>): Promise<T> {
  const res = await fn();
  if (res.data.code !== 0) {
    throw new Error(res.data.message);
  }
  return res.data.data as T;
}

export const api = {
  listTunnels: () => request<Tunnel[]>(() => http.get('/tunnels')),

  getTunnel: (id: string) => request<Tunnel>(() => http.get(`/tunnels/${id}`)),

  createTunnel: (form: TunnelForm) => request<Tunnel>(() => http.post('/tunnels', form)),

  updateTunnel: (id: string, form: TunnelForm) =>
    request<Tunnel>(() => http.put(`/tunnels/${id}`, form)),

  deleteTunnel: (id: string) => request<void>(() => http.delete(`/tunnels/${id}`)),

  startTunnel: (id: string) => request<Tunnel>(() => http.post(`/tunnels/${id}/start`)),

  stopTunnel: (id: string) => request<Tunnel>(() => http.post(`/tunnels/${id}/stop`)),

  getTunnelLogs: (id: string, limit = 100) =>
    request<string[]>(() => http.get(`/tunnels/${id}/logs?limit=${limit}`)),

  systemInfo: () => request<SystemInfo>(() => http.get('/system/info')),
};
