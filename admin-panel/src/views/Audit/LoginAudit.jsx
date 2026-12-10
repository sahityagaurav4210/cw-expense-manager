import React, { useMemo } from "react";
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  Chip,
  Button,
  IconButton,
  Tooltip,
  Stack,
} from "@mui/material";
import { MaterialReactTable, useMaterialReactTable } from "material-react-table";
import SecurityIcon from "@mui/icons-material/Security";
import RefreshIcon from "@mui/icons-material/Refresh";
import LogoutIcon from "@mui/icons-material/Logout";
import BlockIcon from "@mui/icons-material/Block";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import { useLoginAudit } from "../../hooks/useLoginAudit";
import useAppCss from "../../hooks/css/useAppCss";
import CircularProgressLoader from "../../components/core/CircularProgressLoader";
import ConfirmationDialog from "../../components/core/ConfirmationDialog";
import TempLoginBlockDialog from "../../components/dialog/TempLoginBlockDialog";

const formatDateTime = (iso) => {
  if (!iso) return "N/A";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

const formatBlockRemaining = (ttlSeconds) => {
  if (!ttlSeconds || ttlSeconds <= 0) return "";
  const mins = Math.ceil(ttlSeconds / 60);
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return remMins > 0 ? `${hrs}h ${remMins}m` : `${hrs}h`;
  }
  return `${mins}m`;
};

const LoginAudit = () => {
  const { GlobalTableCss, GlobalPaperCss } = useAppCss();
  const {
    activeTab,
    setActiveTab,
    sessions,
    loginHistory,
    auditLogs,
    loading,
    confirmDialog,
    tempBlockDialog,
    fetchAll,
    requestForceLogoutAll,
    requestUnblockLogin,
    cancelConfirm,
    executeConfirm,
  } = useLoginAudit();

  const sessionColumns = useMemo(
    () => [
      {
        accessorKey: "userName",
        header: "User",
        size: 190,
        Cell: ({ row }) => (
          <Box>
            <Typography variant="body2" fontWeight={600}>
              {row.original.userName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.original.userEmail}
            </Typography>
          </Box>
        ),
      },
      {
        accessorKey: "activeSessionCount",
        header: "Active Sessions",
        size: 140,
        Cell: ({ cell }) => (
          <Chip
            label={`${cell.getValue() || 1} active`}
            size="small"
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 700 }}
          />
        ),
      },
      {
        accessorKey: "signInCount",
        header: "Total Sign-Ins",
        size: 130,
        Cell: ({ cell }) => (
          <Chip
            label={`${cell.getValue() || 0} time(s)`}
            size="small"
            variant="outlined"
            sx={{ fontWeight: 700 }}
          />
        ),
      },
      {
        accessorKey: "lastSignedInAt",
        header: "Last Signed In",
        size: 170,
        Cell: ({ cell }) => formatDateTime(cell.getValue()),
      },
      {
        accessorKey: "device",
        header: "Latest Device & IP",
        size: 180,
        Cell: ({ row }) => (
          <Box>
            <Typography variant="body2" fontWeight={600}>
              {row.original.device}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              IP: {row.original.ipAddress}
            </Typography>
          </Box>
        ),
      },
      {
        id: "blockStatus",
        header: "Login Access",
        size: 150,
        Cell: ({ row }) => {
          const blk = row.original.loginBlock;
          if (blk?.isBlocked) {
            return (
              <Chip
                label={`Blocked (${formatBlockRemaining(blk.ttlSeconds)})`}
                size="small"
                color="warning"
                variant="outlined"
                sx={{ fontWeight: 700 }}
              />
            );
          }
          return (
            <Chip
              label="Allowed"
              size="small"
              color="success"
              variant="outlined"
              sx={{ fontWeight: 700 }}
            />
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        size: 130,
        enableSorting: false,
        enableColumnFilter: false,
        Cell: ({ row }) => {
          const item = row.original;
          const isBlocked = item.loginBlock?.isBlocked;

          return (
            <Stack direction="row" spacing={0.5} alignItems="center">
              <Tooltip title="Force Logout All Sessions">
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => requestForceLogoutAll(item)}
                  aria-label="Force logout user"
                >
                  <LogoutIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              {isBlocked ? (
                <Tooltip title="Unblock Login">
                  <IconButton
                    size="small"
                    color="success"
                    onClick={() => requestUnblockLogin(item)}
                    aria-label="Unblock user login"
                  >
                    <LockOpenIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              ) : (
                <Tooltip title="Temporary Block Login">
                  <IconButton
                    size="small"
                    color="warning"
                    onClick={() => tempBlockDialog.handleOpen(item)}
                    aria-label="Temporarily block user login"
                  >
                    <BlockIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </Stack>
          );
        },
      },
    ],
    [requestForceLogoutAll, requestUnblockLogin, tempBlockDialog]
  );

  const auditColumns = useMemo(
    () => [
      {
        accessorKey: "user_name",
        header: "User",
        size: 190,
        Cell: ({ row }) => (
          <Box>
            <Typography variant="body2" fontWeight={600}>
              {row.original.user_name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row.original.email}
            </Typography>
          </Box>
        ),
      },
      {
        accessorKey: "signInCount",
        header: "Total Sign-Ins",
        size: 130,
        Cell: ({ cell }) => (
          <Chip
            label={`${cell.getValue() || 0} time(s)`}
            size="small"
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 700 }}
          />
        ),
      },
      {
        accessorKey: "lastSignedInAt",
        header: "Last Signed In",
        size: 170,
        Cell: ({ cell }) => formatDateTime(cell.getValue()),
      },
      {
        accessorKey: "lastAction",
        header: "Latest Activity",
        size: 200,
        Cell: ({ row }) => (
          <Box display="flex" flexDirection="column" gap={0.5}>
            <Chip
              label={row.original.lastAction}
              size="small"
              variant="outlined"
              color={row.original.lastStatus === "SUCCESS" ? "success" : "error"}
              sx={{ fontWeight: 600, width: "fit-content" }}
            />
            <Typography variant="caption" color="text.secondary">
              {formatDateTime(row.original.lastActivityAt)} ({row.original.totalEvents} events)
            </Typography>
          </Box>
        ),
      },
      {
        accessorKey: "device",
        header: "Latest Device & IP",
        size: 180,
        Cell: ({ row }) => (
          <Box>
            <Typography variant="body2" fontWeight={600}>
              {row.original.device}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              IP: {row.original.ip_address}
            </Typography>
          </Box>
        ),
      },
      {
        id: "blockStatus",
        header: "Login Access",
        size: 150,
        Cell: ({ row }) => {
          const blk = row.original.login_block;
          if (blk?.isBlocked) {
            return (
              <Chip
                label={`Blocked (${formatBlockRemaining(blk.ttlSeconds)})`}
                size="small"
                color="warning"
                variant="outlined"
                sx={{ fontWeight: 700 }}
              />
            );
          }
          return (
            <Chip
              label="Allowed"
              size="small"
              color="success"
              variant="outlined"
              sx={{ fontWeight: 700 }}
            />
          );
        },
      },
      {
        id: "actions",
        header: "User Controls",
        size: 130,
        enableSorting: false,
        enableColumnFilter: false,
        Cell: ({ row }) => {
          const item = row.original;
          const isBlocked = item.login_block?.isBlocked;
          const userPayload = {
            userId: item.user_id,
            userName: item.user_name,
            userEmail: item.email,
          };

          return (
            <Stack direction="row" spacing={0.5} alignItems="center">
              <Tooltip title="Force Logout All Sessions">
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => requestForceLogoutAll(userPayload)}
                  aria-label="Force logout user"
                >
                  <LogoutIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              {isBlocked ? (
                <Tooltip title="Unblock Login">
                  <IconButton
                    size="small"
                    color="success"
                    onClick={() => requestUnblockLogin(userPayload)}
                    aria-label="Unblock user login"
                  >
                    <LockOpenIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              ) : (
                <Tooltip title="Temporary Block Login">
                  <IconButton
                    size="small"
                    color="warning"
                    onClick={() => tempBlockDialog.handleOpen(userPayload)}
                    aria-label="Temporarily block user login"
                  >
                    <BlockIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </Stack>
          );
        },
      },
    ],
    [requestForceLogoutAll, requestUnblockLogin, tempBlockDialog]
  );

  const sessionsTable = useMaterialReactTable({
    columns: sessionColumns,
    data: sessions,
    state: { isLoading: loading },
    enableColumnActions: true,
    enableColumnFilters: true,
    enablePagination: true,
    enableSorting: true,
    initialState: { pagination: { pageSize: 10, pageIndex: 0 } },
    ...GlobalTableCss,
  });

  const auditTableData = activeTab === 1 ? loginHistory : auditLogs;

  const auditTable = useMaterialReactTable({
    columns: auditColumns,
    data: auditTableData,
    state: { isLoading: loading },
    enableColumnActions: true,
    enableColumnFilters: true,
    enablePagination: true,
    enableSorting: true,
    initialState: { pagination: { pageSize: 10, pageIndex: 0 } },
    ...GlobalTableCss,
  });

  if (loading && sessions.length === 0 && loginHistory.length === 0) {
    return <CircularProgressLoader message="Loading, please wait" />;
  }

  return (
    <Box>
      <Paper variant="elevation" elevation={3} sx={GlobalPaperCss}>
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          gap={2}
          mb={2}
        >
          <Box display="flex" alignItems="center" gap={1.5}>
            <SecurityIcon color="primary" sx={{ fontSize: 32 }} />
            <Box>
              <Typography variant="h5" fontWeight={700} color="primary.main">
                Login Sessions &amp; Audit Trail
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Per-user sign-in summary, active sessions, force-logout, and temporary login restrictions (USER accounts)
              </Typography>
            </Box>
          </Box>

          <Tooltip title="Refresh data">
            <span>
              <IconButton color="primary" onClick={fetchAll} disabled={loading}>
                <RefreshIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Box>

        <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(_e, val) => setActiveTab(val)}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab
              label={`Active Sessions (${sessions.length})`}
              sx={{ textTransform: "none", fontWeight: 700 }}
            />
            <Tab
              label={`Login History (${loginHistory.length})`}
              sx={{ textTransform: "none", fontWeight: 700 }}
            />
            <Tab
              label={`Full Audit Trail (${auditLogs.length})`}
              sx={{ textTransform: "none", fontWeight: 700 }}
            />
          </Tabs>
        </Box>

        {activeTab === 0 ? (
          <MaterialReactTable table={sessionsTable} />
        ) : (
          <MaterialReactTable table={auditTable} />
        )}
      </Paper>

      <ConfirmationDialog
        open={confirmDialog.open}
        heading={confirmDialog.heading}
        text={confirmDialog.text}
        isLoading={confirmDialog.loading}
        onSuccess={executeConfirm}
        onCancel={cancelConfirm}
        okBtnTxt={confirmDialog.okBtnTxt}
      />

      <TempLoginBlockDialog
        open={tempBlockDialog.open}
        targetUser={tempBlockDialog.targetUser}
        durationMinutes={tempBlockDialog.durationMinutes}
        onDurationChange={tempBlockDialog.setDurationMinutes}
        reason={tempBlockDialog.reason}
        onReasonChange={tempBlockDialog.setReason}
        submitting={tempBlockDialog.submitting}
        onClose={tempBlockDialog.handleClose}
        onSubmit={tempBlockDialog.handleSubmit}
      />
    </Box>
  );
};

export default LoginAudit;
