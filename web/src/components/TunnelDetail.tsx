import { Box, Typography, Divider, Button, Chip, Alert, IconButton, Tooltip } from '@mui/material';
import { PlayArrow, Stop, Edit, Delete } from '@mui/icons-material';
import { useTunnelStore } from '../store/tunnelStore';

interface Props {
  onEdit: (id: string) => void;
}

export default function TunnelDetail({ onEdit }: Props) {
  const { tunnels, selectedId, startTunnel, stopTunnel, deleteTunnel } = useTunnelStore();

  const tunnel = tunnels.find((t) => t.id === selectedId);

  if (!tunnel) {
    return (
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'background.default',
        }}
      >
        <Typography color="text.secondary">
          请选择一个隧道或创建新隧道
        </Typography>
      </Box>
    );
  }

  const isRunning = tunnel.status === 'running';

  return (
    <Box sx={{ flex: 1, p: 3, overflow: 'auto', bgcolor: 'background.default' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
            {tunnel.name}
          </Typography>
          <Chip
            label={tunnel.status === 'running' ? '运行中' : tunnel.status === 'stopped' ? '已停止' : '错误'}
            size="small"
            color={isRunning ? 'success' : tunnel.status === 'error' ? 'error' : 'default'}
          />
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="contained"
            size="small"
            startIcon={isRunning ? <Stop /> : <PlayArrow />}
            color={isRunning ? 'warning' : 'success'}
            onClick={() => (isRunning ? stopTunnel(tunnel.id) : startTunnel(tunnel.id))}
          >
            {isRunning ? '停止' : '启动'}
          </Button>
          <Tooltip title="编辑">
            <IconButton size="small" onClick={() => onEdit(tunnel.id)} disabled={isRunning}>
              <Edit />
            </IconButton>
          </Tooltip>
          <Tooltip title="删除">
            <IconButton size="small" color="error" onClick={() => deleteTunnel(tunnel.id)} disabled={isRunning}>
              <Delete />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Error message */}
      {tunnel.error_msg && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {tunnel.error_msg}
        </Alert>
      )}

      {/* SSH Connection */}
      <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
        SSH 服务器
      </Typography>
      <DetailRow label="主机" value={tunnel.ssh_host} />
      <DetailRow label="用户" value={tunnel.ssh_user} />
      <DetailRow label="认证" value={tunnel.auth_type === 'password' ? '密码' : '私钥'} />

      <Divider sx={{ my: 2 }} />

      {/* Forwarding Rule */}
      <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
        转发规则
      </Typography>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          p: 2,
          borderRadius: 1,
          bgcolor: 'background.paper',
        }}
      >
        <Box>
          <Typography variant="caption" color="text.secondary">
            本地
          </Typography>
          <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
            {tunnel.local_addr}
          </Typography>
        </Box>
        <Typography color="text.secondary">→</Typography>
        <Box>
          <Typography variant="caption" color="text.secondary">
            远程（通过 SSH）
          </Typography>
          <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
            {tunnel.remote_addr}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', py: 0.5 }}>
      <Typography variant="body2" sx={{ width: 80, color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
        {value}
      </Typography>
    </Box>
  );
}
