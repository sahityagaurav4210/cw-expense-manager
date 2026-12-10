import React, { useMemo } from 'react';
import { Box, Typography, Paper, Grid, Card, CardContent, Chip, Button, IconButton, Tooltip } from '@mui/material';
import { MaterialReactTable, useMaterialReactTable } from 'material-react-table';
import PeopleIcon from '@mui/icons-material/People';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import BlockIcon from '@mui/icons-material/Block';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useUserManagement } from '../../hooks/useUserManagement';
import { useAuth } from '../../context/AuthContext';
import useAppCss from '../../hooks/css/useAppCss';
import CircularProgressLoader from '../../components/core/CircularProgressLoader';
import ConfirmationDialog from '../../components/core/ConfirmationDialog';

const formatDate = (iso) => {
  if (!iso) return 'N/A';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

const UserManagement = () => {
  const { user: currentAdmin } = useAuth();
  const { GlobalTableCss, GlobalPaperCss } = useAppCss();
  const { users, stats, loading, confirmDialog, fetchData, requestToggleStatus, cancelToggleStatus, confirmToggleStatus } =
    useUserManagement();

  const columns = useMemo(
    () => [
      {
        accessorKey: 'id',
        header: 'ID',
        size: 70,
      },
      {
        accessorKey: 'name',
        header: 'Name',
        size: 160,
        Cell: ({ row }) => (
          <Typography variant="body2" fontWeight={600}>
            {row.original.name}
          </Typography>
        ),
      },
      {
        accessorKey: 'email',
        header: 'Email',
        size: 210,
      },
      {
        accessorKey: 'phone_no',
        header: 'Phone',
        size: 130,
        Cell: ({ cell }) => cell.getValue() || 'N/A',
      },
      {
        accessorKey: 'role',
        header: 'Role',
        size: 110,
        Cell: ({ cell }) => {
          const role = (cell.getValue() || 'USER').toUpperCase();
          return (
            <Chip
              label={role}
              size="small"
              color={role === 'ADMIN' ? 'primary' : 'default'}
              variant={role === 'ADMIN' ? 'filled' : 'outlined'}
              sx={{ fontWeight: 700 }}
            />
          );
        },
      },
      {
        accessorKey: 'is_active',
        header: 'Status',
        size: 120,
        Cell: ({ cell }) => {
          const active = cell.getValue() !== false;
          return (
            <Chip
              label={active ? 'Active' : 'Suspended'}
              size="small"
              color={active ? 'success' : 'error'}
              variant="outlined"
              sx={{ fontWeight: 700 }}
            />
          );
        },
      },
      {
        accessorKey: 'two_factor_method',
        header: '2FA',
        size: 120,
        Cell: ({ cell }) => (
          <Chip label={cell.getValue() || 'EMAIL'} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
        ),
      },
      {
        accessorKey: 'created_at',
        header: 'Joined',
        size: 130,
        Cell: ({ cell }) => formatDate(cell.getValue()),
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 150,
        enableSorting: false,
        enableColumnFilter: false,
        Cell: ({ row }) => {
          const target = row.original;
          const isSelf = currentAdmin?.id === target.id;
          const active = target.is_active !== false;

          return (
            <Button
              size="small"
              variant="outlined"
              color={active ? 'error' : 'success'}
              disabled={isSelf}
              onClick={() => requestToggleStatus(target)}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              {isSelf ? 'Current Admin' : active ? 'Suspend' : 'Activate'}
            </Button>
          );
        },
      },
    ],
    [currentAdmin, requestToggleStatus],
  );

  const table = useMaterialReactTable({
    columns,
    data: users,
    state: {
      isLoading: loading,
    },
    enableColumnActions: true,
    enableColumnFilters: true,
    enablePagination: true,
    enableSorting: true,
    initialState: {
      pagination: { pageSize: 10, pageIndex: 0 },
    },
    ...GlobalTableCss,
  });

  if (loading && users.length === 0) {
    return <CircularProgressLoader message="Loading, please wait" />;
  }

  return (
    <Box>
      <Paper variant="elevation" elevation={3} sx={GlobalPaperCss}>
        <Box display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} mb={3}>
          <Box display="flex" alignItems="center" gap={1.5}>
            <PeopleIcon color="primary" sx={{ fontSize: 30 }} />
            <Box>
              <Typography variant="h5" fontWeight={700} color="primary.main">
                User Management
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Monitor registered users and manage account access status
              </Typography>
            </Box>
          </Box>

          <Tooltip title="Refresh users">
            <span>
              <IconButton color="primary" onClick={fetchData} disabled={loading}>
                <RefreshIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Box>

        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Card variant="outlined" sx={{ borderRadius: 2.5, bgcolor: '#eff6ff', borderColor: 'primary.main' }}>
              <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" fontWeight={700} color="text.secondary">
                    TOTAL USERS
                  </Typography>
                  <PeopleIcon color="primary" fontSize="small" />
                </Box>
                <Typography variant="h5" fontWeight={800} color="primary.main" mt={0.5}>
                  {stats.totalUsers}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card variant="outlined" sx={{ borderRadius: 2.5, bgcolor: '#f0fdf4', borderColor: 'success.main' }}>
              <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" fontWeight={700} color="text.secondary">
                    ACTIVE USERS
                  </Typography>
                  <CheckCircleOutlineIcon color="success" fontSize="small" />
                </Box>
                <Typography variant="h5" fontWeight={800} color="success.main" mt={0.5}>
                  {stats.activeUsers}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card variant="outlined" sx={{ borderRadius: 2.5, bgcolor: '#fef2f2', borderColor: 'error.main' }}>
              <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" fontWeight={700} color="text.secondary">
                    SUSPENDED USERS
                  </Typography>
                  <BlockIcon color="error" fontSize="small" />
                </Box>
                <Typography variant="h5" fontWeight={800} color="error.main" mt={0.5}>
                  {stats.suspendedUsers}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card variant="outlined" sx={{ borderRadius: 2.5, bgcolor: '#fffbeb', borderColor: 'warning.main' }}>
              <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" fontWeight={700} color="text.secondary">
                    ADMINISTRATORS
                  </Typography>
                  <AdminPanelSettingsIcon color="warning" fontSize="small" />
                </Box>
                <Typography variant="h5" fontWeight={800} color="warning.dark" mt={0.5}>
                  {stats.adminCount}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <MaterialReactTable table={table} />
      </Paper>

      <ConfirmationDialog
        open={confirmDialog.open}
        heading={confirmDialog.nextStatus ? 'Activate User Account' : 'Suspend User Account'}
        text={
          confirmDialog.user
            ? confirmDialog.nextStatus
              ? `Are you sure you want to activate "${confirmDialog.user.name}" (${confirmDialog.user.email})?`
              : `Are you sure you want to suspend "${confirmDialog.user.name}" (${confirmDialog.user.email})? All active sessions for this user will be logged out immediately.`
            : ''
        }
        isLoading={confirmDialog.loading}
        onSuccess={confirmToggleStatus}
        onCancel={cancelToggleStatus}
        okBtnTxt={confirmDialog.nextStatus ? 'Yes, Activate' : 'Yes, Suspend'}
      />
    </Box>
  );
};

export default UserManagement;
