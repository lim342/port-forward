import { useEffect, useState } from 'react';
import { Box, CssBaseline, ThemeProvider, createTheme, Snackbar, Alert } from '@mui/material';
import { useTunnelStore } from './store/tunnelStore';
import TunnelList from './components/TunnelList';
import TunnelDetail from './components/TunnelDetail';
import TunnelForm from './components/TunnelForm';
import LogPanel from './components/LogPanel';
import SystemInfo from './components/SystemInfo';
import type { TunnelForm as TunnelFormType } from './types/tunnel';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#90caf9' },
    secondary: { main: '#f48fb1' },
    background: {
      default: '#121212',
      paper: '#1e1e1e',
    },
  },
});

export default function App() {
  const { fetchTunnels, fetchSystemInfo, error, clearError, tunnels } = useTunnelStore();
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState<string | undefined>();
  const [editValues, setEditValues] = useState<TunnelFormType | undefined>();

  useEffect(() => {
    fetchTunnels();
    fetchSystemInfo();
  }, [fetchTunnels, fetchSystemInfo]);

  const openCreate = () => {
    setEditId(undefined);
    setEditValues(undefined);
    setFormOpen(true);
  };

  const openEdit = (id: string) => {
    const tunnel = tunnels.find((t) => t.id === id);
    if (!tunnel) return;
    setEditId(id);
    setEditValues({
      name: tunnel.name,
      ssh_host: tunnel.ssh_host,
      ssh_user: tunnel.ssh_user,
      auth_type: tunnel.auth_type,
      password: tunnel.password || '',
      key_path: tunnel.key_path || '',
      local_addr: tunnel.local_addr,
      remote_addr: tunnel.remote_addr,
    });
    setFormOpen(true);
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <SystemInfo />

        <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          <TunnelList onCreate={openCreate} />
          <TunnelDetail onEdit={openEdit} />
        </Box>

        <LogPanel />
      </Box>

      <TunnelForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editId={editId}
        initialValues={editValues}
      />

      <Snackbar
        open={!!error}
        autoHideDuration={5000}
        onClose={clearError}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="error" onClose={clearError} sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}
