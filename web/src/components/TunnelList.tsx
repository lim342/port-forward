import {
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Typography,
  Button,
  Tooltip,
  Chip,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  Add as AddIcon,
  Circle as CircleIcon,
} from '@mui/icons-material';
import { useTunnelStore } from '../store/tunnelStore';

const statusColor = {
  running: '#4caf50',
  stopped: '#9e9e9e',
  error: '#f44336',
} as const;

interface Props {
  onCreate: () => void;
}

export default function TunnelList({ onCreate }: Props) {
  const { tunnels, selectedId, selectTunnel, startTunnel, stopTunnel, loading } =
    useTunnelStore();

  return (
    <Box
      sx={{
        width: 280,
        minWidth: 280,
        borderRight: 1,
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
      }}
    >
      <Box sx={{ p: 2 }}>
        <Button
          variant="contained"
          fullWidth
          startIcon={<AddIcon />}
          onClick={onCreate}
          size="small"
        >
          新建隧道
        </Button>
      </Box>

      <List sx={{ flex: 1, overflow: 'auto', px: 1 }}>
        {tunnels.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
            暂无隧道。点击"新建隧道"创建。
          </Typography>
        )}
        {tunnels.map((t) => (
          <ListItemButton
            key={t.id}
            selected={selectedId === t.id}
            onClick={() => selectTunnel(t.id)}
            sx={{ borderRadius: 1, mb: 0.5 }}
          >
            <ListItemIcon sx={{ minWidth: 32 }}>
              <CircleIcon sx={{ fontSize: 12, color: statusColor[t.status] }} />
            </ListItemIcon>
            <ListItemText
              primary={t.name}
              secondary={t.local_addr}
            />
            <Chip
              label={t.status === 'running' ? '运行中' : t.status === 'stopped' ? '已停止' : '错误'}
              size="small"
              variant="outlined"
              sx={{ fontSize: 10, height: 20, mr: 0.5 }}
              color={
                t.status === 'running'
                  ? 'success'
                  : t.status === 'error'
                    ? 'error'
                    : 'default'
              }
            />
            <Tooltip title={t.status === 'running' ? '停止' : '启动'}>
              <span>
                <IconButton
                  size="small"
                  disabled={loading}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (t.status === 'running') {
                      stopTunnel(t.id);
                    } else {
                      startTunnel(t.id);
                    }
                  }}
                >
                  {t.status === 'running' ? (
                    <StopIcon fontSize="small" />
                  ) : (
                    <PlayIcon fontSize="small" />
                  )}
                </IconButton>
              </span>
            </Tooltip>
          </ListItemButton>
        ))}
      </List>
    </Box>
  );
}
