export interface Tunnel {
  id: string;
  name: string;
  status: 'running' | 'stopped' | 'error'; // running=运行中, stopped=已停止, error=错误

  ssh_host: string;
  ssh_user: string;
  auth_type: 'password' | 'key';
  password?: string;
  key_path?: string;

  local_addr: string;
  remote_addr: string;

  created_at: string;
  updated_at: string;
  error_msg?: string;
}

export interface SystemInfo {
  version: string;
  startedAt: string;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data?: T;
}

export interface TunnelForm {
  name: string;
  ssh_host: string;
  ssh_user: string;
  auth_type: 'password' | 'key';
  password: string;
  key_path: string;
  local_addr: string;
  remote_addr: string;
}

export const defaultTunnelForm: TunnelForm = {
  name: '',
  ssh_host: '',
  ssh_user: '',
  auth_type: 'password',
  password: '',
  key_path: '',
  local_addr: '127.0.0.1:',
  remote_addr: '',
};
