import React from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import dayjs from 'dayjs';
import PaperComponent from '../core/PaperComponent';
import AppDialogTitle from '../core/AppDialogTitle';
import CircularProgressLoader from '../core/CircularProgressLoader';

const formatCurrency = (val) =>
  `₹${parseFloat(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const SelectCreditCardDuesDialog = ({
  open,
  dues,
  loading = false,
  selectedIds,
  selectedTotal,
  onToggle,
  onSelectAll,
  onClearAll,
  onClose,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperComponent={PaperComponent}>
      <AppDialogTitle
        title="Select Credit Card Dues to Settle"
        onClose={onClose}
        Icon={<CreditCardIcon sx={{ color: 'white' }} />}
      />
      <DialogContent dividers sx={{ overflowY: 'auto' }}>
        {loading ? (
          <Box py={6}>
            <CircularProgressLoader text="Loading pending dues, please wait..." takeHeight={false} />
          </Box>
        ) : dues.length === 0 ? (
          <Box py={4} textAlign="center">
            <Typography variant="body2" color="text.secondary">
              No pending credit card dues found.
            </Typography>
          </Box>
        ) : (
          <Stack spacing={2}>
            <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
              <Box display="flex" alignItems="center" gap={1}>
                <Chip
                  label={`${selectedIds.length} of ${dues.length} selected`}
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ fontWeight: 600 }}
                />
                <Typography variant="subtitle2" fontWeight={800} color="primary.main">
                  Total: {formatCurrency(selectedTotal)}
                </Typography>
              </Box>
              <Box display="flex" gap={1}>
                <Button size="small" onClick={onSelectAll} sx={{ textTransform: 'none', fontWeight: 600 }}>
                  Select All
                </Button>
                <Button size="small" color="secondary" onClick={onClearAll} sx={{ textTransform: 'none', fontWeight: 600 }}>
                  Clear
                </Button>
              </Box>
            </Box>

            <Divider />

            <Stack spacing={1}>
              {dues.map((item) => {
                const isChecked = selectedIds.includes(item.id);
                return (
                  <Paper
                    key={item.id}
                    variant="outlined"
                    onClick={() => onToggle(item.id)}
                    sx={{
                      p: 1.25,
                      borderRadius: 2,
                      cursor: 'pointer',
                      borderColor: isChecked ? 'primary.main' : 'divider',
                      bgcolor: isChecked ? 'rgba(0, 0, 128, 0.04)' : 'background.default',
                      transition: 'all 0.15s ease-in-out',
                    }}
                  >
                    <Box display="flex" alignItems="center" justifyContent="space-between" gap={1}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Checkbox size="small" checked={isChecked} sx={{ p: 0 }} />
                        <Box>
                          <Typography variant="body2" fontWeight={700} color="primary.main">
                            {item.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            {item.expense_date ? dayjs(item.expense_date).format('YYYY-MM-DD') : 'N/A'}
                            {item.UserPaymentAccount
                              ? ` · ${item.UserPaymentAccount.bank_name} (${item.UserPaymentAccount.account_number})`
                              : ''}
                          </Typography>
                        </Box>
                      </Box>
                      <Typography variant="body2" fontWeight={800} color="error.main">
                        {formatCurrency(item.amount)}
                      </Typography>
                    </Box>
                  </Paper>
                );
              })}
            </Stack>
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 1.5 }}>
        <Button
          variant="outlined"
          color="secondary"
          size="small"
          startIcon={<CloseIcon fontSize="small" />}
          onClick={onClose}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          color="primary"
          size="small"
          startIcon={<CheckIcon fontSize="small" />}
          onClick={() => onConfirm(selectedIds, selectedTotal)}
          disabled={loading}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Confirm Selection
        </Button>
      </DialogActions>
    </Dialog>
  );
};

SelectCreditCardDuesDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  dues: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  selectedIds: PropTypes.array.isRequired,
  selectedTotal: PropTypes.number.isRequired,
  onToggle: PropTypes.func.isRequired,
  onSelectAll: PropTypes.func.isRequired,
  onClearAll: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
};

export default React.memo(SelectCreditCardDuesDialog);
