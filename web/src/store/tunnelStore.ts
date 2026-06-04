import { create } from 'zustand';
import { api } from '../api/client';
import type { Tunnel, TunnelForm, SystemInfo } from '../types/tunnel';

interface TunnelStore {
  tunnels: Tunnel[];
  selectedId: string | null;
  logs: string[];
  systemInfo: SystemInfo | null;
  loading: boolean;
  error: string | null;

  fetchTunnels: () => Promise<void>;
  selectTunnel: (id: string | null) => void;
  createTunnel: (form: TunnelForm) => Promise<void>;
  updateTunnel: (id: string, form: TunnelForm) => Promise<void>;
  deleteTunnel: (id: string) => Promise<void>;
  startTunnel: (id: string) => Promise<void>;
  stopTunnel: (id: string) => Promise<void>;
  fetchLogs: (id: string) => Promise<void>;
  fetchSystemInfo: () => Promise<void>;
  clearError: () => void;
}

export const useTunnelStore = create<TunnelStore>((set, get) => ({
  tunnels: [],
  selectedId: null,
  logs: [],
  systemInfo: null,
  loading: false,
  error: null,

  fetchTunnels: async () => {
    try {
      const tunnels = await api.listTunnels();
      set({ tunnels });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  selectTunnel: (id) => {
    set({ selectedId: id, logs: [] });
    if (id) {
      get().fetchLogs(id);
    }
  },

  createTunnel: async (form) => {
    set({ loading: true, error: null });
    try {
      await api.createTunnel(form);
      await get().fetchTunnels();
    } catch (e: any) {
      set({ error: e.message });
    } finally {
      set({ loading: false });
    }
  },

  updateTunnel: async (id, form) => {
    set({ loading: true, error: null });
    try {
      await api.updateTunnel(id, form);
      await get().fetchTunnels();
    } catch (e: any) {
      set({ error: e.message });
    } finally {
      set({ loading: false });
    }
  },

  deleteTunnel: async (id) => {
    set({ loading: true, error: null });
    try {
      await api.deleteTunnel(id);
      if (get().selectedId === id) {
        set({ selectedId: null, logs: [] });
      }
      await get().fetchTunnels();
    } catch (e: any) {
      set({ error: e.message });
    } finally {
      set({ loading: false });
    }
  },

  startTunnel: async (id) => {
    set({ loading: true, error: null });
    try {
      await api.startTunnel(id);
      await get().fetchTunnels();
      if (get().selectedId === id) {
        await get().fetchLogs(id);
      }
    } catch (e: any) {
      set({ error: e.message });
    } finally {
      set({ loading: false });
    }
  },

  stopTunnel: async (id) => {
    set({ loading: true, error: null });
    try {
      await api.stopTunnel(id);
      await get().fetchTunnels();
      if (get().selectedId === id) {
        await get().fetchLogs(id);
      }
    } catch (e: any) {
      set({ error: e.message });
    } finally {
      set({ loading: false });
    }
  },

  fetchLogs: async (id) => {
    try {
      const logs = await api.getTunnelLogs(id);
      set({ logs });
    } catch {
      // silently ignore
    }
  },

  fetchSystemInfo: async () => {
    try {
      const info = await api.systemInfo();
      set({ systemInfo: info });
    } catch {
      // silently ignore
    }
  },

  clearError: () => set({ error: null }),
}));
