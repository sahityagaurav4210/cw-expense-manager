import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Button,
  CircularProgress,
  IconButton,
  Tooltip,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DevicesIcon from '@mui/icons-material/Devices';
import SecurityIcon from '@mui/icons-material/Security';
import LogoutIcon from '@mui/icons-material/Logout';
import RefreshIcon from '@mui/icons-material/Refresh';
import dayjs from 'dayjs';
import useAppCss from '../../hooks/css/useAppCss';
import { useActiveSessions } from '../../hooks/useActiveSessions';
import ConfirmationDialog from '../core/ConfirmationDialog';

const ActiveSessionsAccordion = () => {
  const { GlobalPaperCss } = useAppCss();
  const {
    sessions,
    loading,
    expanded,
    confirmDialog,
    fetchSessions,
    handleAccordionToggle,
    requestRevokeSession,
    cancelRevokeSession,
    confirmRevokeSession,
  } = useActiveSessions();

  return (
    <>
      <Paper elevation={2} sx={{ ...GlobalPaperCss, mt: 3 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" gap={1.5} mb={2.5}>
          <Box display="flex" alignItems="center" gap={1.5}>
            <SecurityIcon color="primary" sx={{ fontSize: 28 }} />
            <Typography variant="h6" fontWeight={700} color="primary.main">
              Security &amp; Sessions
            </Typography>
          </Box>

          <Tooltip title="Refresh active sessions">
            <span>
              <IconButton size="small" color="primary" onClick={fetchSessions} disabled={loading}>
                <RefreshIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Box>

        <Accordion
          expanded={expanded}
          onChange={handleAccordionToggle}
          variant="outlined"
          sx={{ borderRadius: '10px !important', '&:before': { display: 'none' } }}
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box display="flex" alignItems="center" gap={1.5} width="100%">
              <DevicesIcon color="primary" fontSize="small" />
              <Typography fontWeight={600}>Active Sessions</Typography>
              <Chip
                label={sessions.length}
                size="small"
                color={sessions.length > 0 ? 'primary' : 'default'}
                variant="outlined"
                sx={{ ml: 'auto', mr: 1, fontWeight: 600 }}
              />
            </Box>
          </AccordionSummary>

          <AccordionDetails sx={{ pt: 0 }}>
            {loading ? (
              <Box display="flex" justifyContent="center" py={2}>
                <CircularProgress size={22} />
              </Box>
            ) : sessions.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                No active sessions found.
              </Typography>
            ) : (
              <List disablePadding>
                {sessions.map((session, idx) => (
                  <React.Fragment key={session.sessionId}>
                    {idx > 0 && <Divider />}
                    <ListItem
                      disableGutters
                      sx={{
                        flexDirection: { xs: 'column', sm: 'row' },
                        alignItems: { xs: 'flex-start', sm: 'center' },
                        gap: 1.5,
                        py: 1.5,
                      }}
                    >
                      <Box display="flex" alignItems="center" gap={1.5} flex={1} minWidth={0}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <DevicesIcon color={session.isCurrent ? 'primary' : 'action'} fontSize="small" />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                              <Typography variant="body1" fontWeight={600}>
                                {session.device || 'Unknown Device'}
                              </Typography>
                              {session.isCurrent && (
                                <Chip
                                  label="Current Session"
                                  size="small"
                                  color="success"
                                  variant="outlined"
                                  sx={{ fontWeight: 600, height: 22 }}
                                />
                              )}
                            </Box>
                          }
                          secondary={
                            <Typography variant="caption" color="text.secondary" component="span">
                              IP: {session.ipAddress || 'Unknown IP'}
                              {session.createdAt
                                ? ` • Signed in: ${dayjs(session.createdAt).format('DD MMM YYYY, hh:mm A')}`
                                : ''}
                            </Typography>
                          }
                        />
                      </Box>

                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        startIcon={<LogoutIcon fontSize="small" />}
                        onClick={() => requestRevokeSession(session)}
                        sx={{ textTransform: 'none', fontWeight: 600, flexShrink: 0 }}
                      >
                        Log out
                      </Button>
                    </ListItem>
                  </React.Fragment>
                ))}
              </List>
            )}
          </AccordionDetails>
        </Accordion>
      </Paper>

      <ConfirmationDialog
        open={confirmDialog.open}
        heading="Invalidate Session"
        text={
          confirmDialog.session?.isCurrent
            ? `Are you sure you want to log out of your current session (${confirmDialog.session?.device})? You will be signed out immediately.`
            : `Are you sure you want to log out "${confirmDialog.session?.device || 'this device'}" (IP: ${
                confirmDialog.session?.ipAddress || 'Unknown'
              })?`
        }
        isLoading={confirmDialog.loading}
        onSuccess={confirmRevokeSession}
        onCancel={cancelRevokeSession}
        okBtnTxt="Yes, Log out"
      />
    </>
  );
};

export default ActiveSessionsAccordion;
