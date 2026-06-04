import { useState, useEffect, useRef } from 'react';
import { Box, Typography, IconButton, Collapse } from '@mui/material';
import { ExpandMore, ExpandLess } from '@mui/icons-material';
import { useTunnelStore } from '../store/tunnelStore';

export default function LogPanel() {
  const { logs, selectedId, fetchLogs } = useTunnelStore();
  const [expanded, setExpanded] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-refresh logs every 3s for running tunnel
  useEffect(() => {
    if (!selectedId) return;
    const interval = setInterval(() => fetchLogs(selectedId), 3000);
    return () => clearInterval(interval);
  }, [selectedId, fetchLogs]);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  if (!selectedId) return null;

  return (
    <Box sx={{ borderTop: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 0.5,
          cursor: 'pointer',
        }}
        onClick={() => setExpanded(!expanded)}
      >
        <Typography variant="caption" color="text.secondary">
          日志 ({logs.length})
        </Typography>
        <IconButton size="small">{expanded ? <ExpandLess /> : <ExpandMore />}</IconButton>
      </Box>
      <Collapse in={expanded}>
        <Box
          sx={{
            height: 150,
            overflow: 'auto',
            px: 2,
            pb: 1,
            fontFamily: 'monospace',
            fontSize: 12,
          }}
        >
          {logs.length === 0 && (
            <Typography variant="caption" color="text.secondary">
              暂无日志。
            </Typography>
          )}
          {logs.map((log, i) => (
            <Typography key={i} variant="caption" sx={{ display: 'block', lineHeight: 1.6 }}>
              {log}
            </Typography>
          ))}
          <div ref={bottomRef} />
        </Box>
      </Collapse>
    </Box>
  );
}
