import React from 'react';
import { Box, Button, Chip, Dialog, DialogActions, DialogContent, Divider, Grid, Typography } from '@mui/material';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import CloseIcon from '@mui/icons-material/Close';
import dayjs from 'dayjs';
import PropTypes from 'prop-types';
import PaperComponent from '../core/PaperComponent';
import AppDialogTitle from '../core/AppDialogTitle';
import NotApplicableChip from '../core/NotApplicableChip';
import CircularProgressLoader from '../core/CircularProgressLoader';

const ACCOUNT_TYPE_LABELS = {
  bank_account: 'Bank Account',
  credit_prepaid_card: 'Credit / Prepaid Card',
  debit_card: 'Debit Card',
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

const ViewExpenseDialog = ({ open, expense, loading = false, onClose }) => {
  if (!open) return null;

  const mode = expense?.payment_mode || 'Cash';
  const isCC = mode === 'Credit Card';
  const isSettled = Boolean(expense?.is_settled);
  const account = expense?.UserPaymentAccount;
  const shortDescription = expense?.short_description ?? expense?.shortDescription ?? '';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperComponent={PaperComponent}>
      <AppDialogTitle title="Expense Record Details" onClose={onClose} Icon={<ReceiptLongIcon sx={{ color: 'white' }} />} />
      <DialogContent dividers sx={{ overflowY: 'auto' }}>
        {loading || !expense ? (
          <Box py={6}>
            <CircularProgressLoader text="Loading, please wait..." takeHeight={false} />
          </Box>
        ) : (
        <Grid container spacing={2}>
          <DetailRow label="Expense ID">
            <Typography variant="body2" fontWeight={600}>
              #{expense.id}
            </Typography>
          </DetailRow>

          <DetailRow label="Expense Date">
            <Typography variant="body2" fontWeight={600}>
              {expense.expense_date ? dayjs(expense.expense_date).format('YYYY-MM-DD') : 'N/A'}
            </Typography>
          </DetailRow>

          <Grid item xs={12}>
            <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={0.5}>
              Expense Name
            </Typography>
            <Typography variant="body1" fontWeight={700} color="primary.main">
              {expense.name}
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={0.5}>
              Short Description
            </Typography>
            {String(shortDescription).trim() ? (
              <Typography variant="body2" color="text.primary" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {shortDescription}
              </Typography>
            ) : (
              <NotApplicableChip />
            )}
          </Grid>

          <Grid item xs={12}>
            <Divider />
          </Grid>

          <DetailRow label="Amount">
            <Typography variant="h6" fontWeight={800} color="primary.main">
              ₹{parseFloat(expense.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </Typography>
          </DetailRow>

          <DetailRow label="Category">
            <Chip
              label={expense.Category?.name || 'Not Defined'}
              size="small"
              color={expense.Category?.name ? 'primary' : 'secondary'}
              variant="outlined"
            />
          </DetailRow>

          <DetailRow label="Expense Type">
            <Chip label={expense.type} size="small" color={expense.type === 'Fixed' ? 'warning' : 'info'} />
          </DetailRow>

          <DetailRow label="Payment Mode">
            <Box display="flex" alignItems="center" gap={0.75} flexWrap="wrap">
              <Chip
                label={mode}
                size="small"
                color={isCC ? 'secondary' : mode === 'UPI' ? 'info' : mode === 'Cash' ? 'success' : 'default'}
                variant="outlined"
              />
              {isCC && (
                <Chip
                  label={isSettled ? 'Settled' : 'Pending Dues'}
                  size="small"
                  color={isSettled ? 'success' : 'warning'}
                />
              )}
            </Box>
          </DetailRow>

          <Grid item xs={12}>
            <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={0.5}>
              Bank Account / Card No.
            </Typography>
            {account ? (
              <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                <Typography variant="body2" fontWeight={600}>
                  {account.bank_name} ({account.account_number})
                </Typography>
                {account.type && (
                  <Chip label={ACCOUNT_TYPE_LABELS[account.type] || account.type} size="small" variant="outlined" />
                )}
              </Box>
            ) : (
              <NotApplicableChip />
            )}
          </Grid>

          <Grid item xs={12}>
            <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={0.5}>
              Transaction Number / UPI Reference No.
            </Typography>
            {expense.transaction_ref_no ? (
              <Typography variant="body2" fontWeight={600} sx={{ wordBreak: 'break-all' }}>
                {expense.transaction_ref_no}
              </Typography>
            ) : (
              <NotApplicableChip />
            )}
          </Grid>

          <Grid item xs={12}>
            <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={0.5}>
              Attached Bill / Receipt
            </Typography>
            {expense.bill_url ? (
              <Typography variant="body2" fontWeight={600} color="primary.main">
                {expense.bill_original_name || 'Attached Receipt'}
              </Typography>
            ) : (
              <NotApplicableChip />
            )}
          </Grid>

          {expense.created_at && (
            <DetailRow label="Created At">
              <Typography variant="caption" color="text.secondary">
                {dayjs(expense.created_at).format('YYYY-MM-DD HH:mm')}
              </Typography>
            </DetailRow>
          )}

          {expense.updated_at && (
            <DetailRow label="Last Updated">
              <Typography variant="caption" color="text.secondary">
                {dayjs(expense.updated_at).format('YYYY-MM-DD HH:mm')}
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

ViewExpenseDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  expense: PropTypes.object,
  loading: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
};

export default React.memo(ViewExpenseDialog);
