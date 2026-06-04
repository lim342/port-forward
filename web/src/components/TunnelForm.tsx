import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useTunnelStore } from '../store/tunnelStore';
import type { TunnelForm as TunnelFormType } from '../types/tunnel';
import { defaultTunnelForm } from '../types/tunnel';

interface Props {
  open: boolean;
  onClose: () => void;
  editId?: string;
  initialValues?: TunnelFormType;
}

export default function TunnelForm({ open, onClose, editId, initialValues }: Props) {
  const { createTunnel, updateTunnel } = useTunnelStore();
  const isEdit = !!editId;

  const [form, setForm] = useState<TunnelFormType>(initialValues || defaultTunnelForm);
  const [showPassword, setShowPassword] = useState(false);

  const set = (field: keyof TunnelFormType) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async () => {
    try {
      if (isEdit && editId) {
        await updateTunnel(editId, form);
      } else {
        await createTunnel(form);
      }
      onClose();
    } catch {
      // error handled by store
    }
  };

  const isValid =
    form.name.trim() !== '' &&
    form.ssh_host.trim() !== '' &&
    form.ssh_user.trim() !== '' &&
    form.local_addr.trim() !== '' &&
    form.remote_addr.trim() !== '' &&
    (form.auth_type === 'password' ? form.password.trim() !== '' : form.key_path.trim() !== '');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{isEdit ? '编辑隧道' : '新建隧道'}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <TextField label="名称" value={form.name} onChange={set('name')} fullWidth required />

          <TextField
            select
            label="认证方式"
            value={form.auth_type}
            onChange={set('auth_type')}
            fullWidth
          >
            <MenuItem value="password">密码</MenuItem>
            <MenuItem value="key">私钥</MenuItem>
          </TextField>

          <TextField label="SSH 主机" value={form.ssh_host} onChange={set('ssh_host')} placeholder="ssh.example.com:22" fullWidth required />
          <TextField label="SSH 用户" value={form.ssh_user} onChange={set('ssh_user')} placeholder="root" fullWidth required />

          {form.auth_type === 'password' ? (
            <TextField
              label="密码"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={set('password')}
              fullWidth
              required
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
          ) : (
            <TextField label="私钥路径" value={form.key_path} onChange={set('key_path')} placeholder="~/.ssh/id_rsa" fullWidth required />
          )}

          <TextField
            label="本地地址"
            value={form.local_addr}
            onChange={set('local_addr')}
            placeholder="127.0.0.1:3306"
            fullWidth
            required
            helperText="本地监听地址"
          />
          <TextField
            label="远程地址"
            value={form.remote_addr}
            onChange={set('remote_addr')}
            placeholder="db.internal:3306"
            fullWidth
            required
            helperText="SSH 服务器可访问的远程地址"
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>取消</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={!isValid}>
          {isEdit ? '保存' : '创建'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
