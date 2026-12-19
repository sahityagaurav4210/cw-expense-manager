import React from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import HandshakeIcon from '@mui/icons-material/Handshake';
import CloseIcon from '@mui/icons-material/Close';
import dayjs from 'dayjs';
import PropTypes from 'prop-types';
import PaperComponent from '../core/PaperComponent';
import AppDialogTitle from '../core/AppDialogTitle';
import NotApplicableChip from '../core/NotApplicableChip';
import CircularProgressLoader from '../core/CircularProgressLoader';

const STATUS_CONFIG = {
  PENDING: { label: 'Pending', color: 'warning' },
  PARTIALLY_SETTLED: { label: 'Partial', color: 'info' },
  SETTLED: { label: 'Settled', color: 'success' },
  WRITTEN_OFF: { label: 'Written Off', color: 'error' },
};

const DetailRow = ({ label, children }) => (
  <Grid item xs={12} sm={6}>
    <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={0.5}>
      {label}
    </Typography>
    <Box>{children}</Box>
  </Grid>
);

DetailRow.propTypes = {
  label: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

const formatCurrency = (val) =>
  `₹${parseFloat(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const ViewDebtDialog = ({ open, debt, loading = false, onClose }) => {
  if (!open) return null;

  const isLent = debt?.type === 'LENT';
  const statusInfo = STATUS_CONFIG[debt?.status] || STATUS_CONFIG.PENDING;
  const initialAmount = parseFloat(debt?.initial_amount || 0);
  const settledAmount = parseFloat(debt?.settled_amount || 0);
  const balanceAmount =
    debt?.balance_amount !== undefined
      ? parseFloat(debt.balance_amount)
      : Math.max(0, initialAmount - settledAmount);
  const settlements = Array.isArray(debt?.settlements) ? debt.settlements : [];

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperComponent={PaperComponent}>
      <AppDialogTitle
        title="Debt / Receivable Details"
        onClose={onClose}
        Icon={<HandshakeIcon sx={{ color: 'white' }} />}
      />
      <DialogContent dividers sx={{ overflowY: 'auto' }}>
        {loading || !debt ? (
          <Box py={6}>
            <CircularProgressLoader text="Loading, please wait..." takeHeight={false} />
          </Box>
        ) : (
          <Grid container spacing={2}>
            <DetailRow label="Record ID">
              <Typography variant="body2" fontWeight={600}>
                #{debt.id}
              </Typography>
            </DetailRow>

            <DetailRow label="Type">
              <Chip
                label={isLent ? 'Money Lent' : 'Money Borrowed'}
                size="small"
                color={isLent ? 'success' : 'warning'}
                variant="outlined"
                sx={{ fontWeight: 700 }}
              />
            </DetailRow>

            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={0.5}>
                Person / Entity
              </Typography>
              <Typography variant="body1" fontWeight={700} color="primary.main">
                {debt.person_name}
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={0.5}>
                Contact Info
              </Typography>
              {debt.contact_info ? (
                <Typography variant="body2" fontWeight={600} sx={{ wordBreak: 'break-word' }}>
                  {debt.contact_info}
                </Typography>
              ) : (
                <NotApplicableChip />
              )}
            </Grid>

            <Grid item xs={12}>
              <Divider />
            </Grid>

            <DetailRow label="Total Amount">
              <Typography variant="h6" fontWeight={800} color="primary.main">
                {formatCurrency(initialAmount)}
              </Typography>
            </DetailRow>

            <DetailRow label="Settled Amount">
              <Typography variant="h6" fontWeight={800} color="success.main">
                {formatCurrency(settledAmount)}
              </Typography>
            </DetailRow>

            <DetailRow label="Outstanding Balance">
              <Typography
                variant="h6"
                fontWeight={800}
                color={balanceAmount === 0 ? 'text.secondary' : 'error.main'}
              >
                {formatCurrency(balanceAmount)}
              </Typography>
            </DetailRow>

            <DetailRow label="Status">
              <Box display="flex" alignItems="center" gap={0.75} flexWrap="wrap">
                <Chip
                  label={statusInfo.label}
                  size="small"
                  color={statusInfo.color}
                  sx={{ fontWeight: 600 }}
                />
                {debt.is_overdue && (
                  <Chip label="Overdue" size="small" color="error" variant="outlined" sx={{ fontWeight: 600 }} />
                )}
              </Box>
            </DetailRow>

            <DetailRow label={isLent ? 'Lent Date' : 'Borrowed Date'}>
              <Typography variant="body2" fontWeight={600}>
                {debt.lent_date ? dayjs(debt.lent_date).format('YYYY-MM-DD') : 'N/A'}
              </Typography>
            </DetailRow>

            <DetailRow label="Due Date">
              {debt.due_date ? (
                <Typography
                  variant="body2"
                  fontWeight={600}
                  color={debt.is_overdue ? 'error.main' : 'text.primary'}
                >
                  {dayjs(debt.due_date).format('YYYY-MM-DD')}
                </Typography>
              ) : (
                <NotApplicableChip />
              )}
            </DetailRow>

            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={0.5}>
                Notes
              </Typography>
              {debt.notes && String(debt.notes).trim() ? (
                <Typography variant="body2" color="text.primary" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {debt.notes}
                </Typography>
              ) : (
                <NotApplicableChip />
              )}
            </Grid>

            <Grid item xs={12}>
              <Divider />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={1}>
                Settlement History ({settlements.length})
              </Typography>
              {settlements.length > 0 ? (
                <Stack spacing={1}>
                  {settlements.map((s) => (
                    <Paper
                      key={s.id}
                      variant="outlined"
                      sx={{ p: 1.25, borderRadius: 2, bgcolor: 'background.default' }}
                    >
                      <Box display="flex" justifyContent="space-between" alignItems="center" gap={1}>
                        <Typography variant="body2" fontWeight={700} color="success.main">
                          {formatCurrency(s.amount)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                          {s.settled_date ? dayjs(s.settled_date).format('YYYY-MM-DD') : 'N/A'}
                        </Typography>
                      </Box>
                      {s.notes && String(s.notes).trim() && (
                        <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                          {s.notes}
                        </Typography>
                      )}
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <NotApplicableChip />
              )}
            </Grid>

            {debt.created_at && (
              <DetailRow label="Created At">
                <Typography variant="caption" color="text.secondary">
                  {dayjs(debt.created_at).format('YYYY-MM-DD HH:mm')}
                </Typography>
              </DetailRow>
            )}

            {debt.updated_at && (
              <DetailRow label="Last Updated">
                <Typography variant="caption" color="text.secondary">
                  {dayjs(debt.updated_at).format('YYYY-MM-DD HH:mm')}
                </Typography>
              </DetailRow>
            )}
          </Grid>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 1.5 }}>
        <Button
          variant="outlined"
          color="primary"
          size="small"
          startIcon={<CloseIcon fontSize="small" />}
          onClick={onClose}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

ViewDebtDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  debt: PropTypes.object,
  loading: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
};

export default React.memo(ViewDebtDialog);
