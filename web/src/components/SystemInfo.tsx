import { Box, Typography, Chip } from '@mui/material';
import { useTunnelStore } from '../store/tunnelStore';

export default function SystemInfo() {
  const { systemInfo, tunnels } = useTunnelStore();
  const running = tunnels.filter((t) => t.status === 'running').length;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 3,
        py: 1.5,
        borderBottom: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
        🔀 端口转发
      </Typography>
      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
        <Chip
          label={`${running} 运行中`}
          size="small"
          color={running > 0 ? 'success' : 'default'}
          variant="outlined"
        />
        {systemInfo && (
          <Typography variant="caption" color="text.secondary">
            v{systemInfo.version}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
