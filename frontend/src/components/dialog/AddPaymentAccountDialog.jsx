import React from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  MenuItem,
  TextField,
} from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import AddIcon from '@mui/icons-material/Add';
import PropTypes from 'prop-types';
import PaperComponent from '../core/PaperComponent';
import AppDialogTitle from '../core/AppDialogTitle';
import CaptchaComponent from '../core/CaptchaComponent';
import useAppCss from '../../hooks/css/useAppCss';

const AddPaymentAccountDialog = ({
  open,
  formData,
  errors,
  submitting,
  onClose,
  onChange,
  onCaptchaIdChange,
  onSubmit,
}) => {
  const { RequiredFieldCss } = useAppCss();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperComponent={PaperComponent}
    >
      <AppDialogTitle
        title="Add Bank Account / Card"
        onClose={onClose}
        Icon={<AccountBalanceIcon sx={{ color: 'white' }} />}
      />
      <Box
        component="form"
        onSubmit={onSubmit}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          overflow: 'hidden',
          minHeight: 0,
        }}
      >
        <DialogContent dividers sx={{ overflowY: 'auto' }}>
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              label="Bank Name"
              value={formData.bankName}
              onChange={onChange('bankName')}
              error={Boolean(errors.bankName)}
              helperText={errors.bankName}
              fullWidth
              required
              disabled={submitting}
              size="small"
              inputProps={{ maxLength: 100 }}
              sx={RequiredFieldCss}
            />

            <TextField
              select
              label="Type"
              value={formData.type}
              onChange={onChange('type')}
              error={Boolean(errors.type)}
              helperText={errors.type}
              fullWidth
              required
              disabled={submitting}
              size="small"
              sx={RequiredFieldCss}
            >
              <MenuItem value="bank_account">Bank Account</MenuItem>
              <MenuItem value="credit_prepaid_card">Credit / Prepaid Card</MenuItem>
              <MenuItem value="debit_card">Debit Card</MenuItem>
            </TextField>

            <TextField
              label={
                formData.type === 'bank_account'
                  ? 'Account Number'
                  : formData.type === 'debit_card'
                  ? 'Debit Card Number'
                  : 'Credit / Prepaid Card Number'
              }
              placeholder={
                formData.type === 'bank_account'
                  ? 'Enter 9 to 18 digit account number'
                  : '1234 5678 9012 3456'
              }
              value={formData.accountNumber}
              onChange={onChange('accountNumber')}
              error={Boolean(errors.accountNumber)}
              helperText={errors.accountNumber}
              fullWidth
              required
              disabled={submitting}
              size="small"
              inputProps={
                formData.type === 'bank_account'
                  ? { maxLength: 18, inputMode: 'numeric' }
                  : { maxLength: 23, inputMode: 'numeric' }
              }
              sx={RequiredFieldCss}
            />

            {formData.type === 'credit_prepaid_card' && (
              <TextField
                label="Statement Generation Date (Day of Month)"
                type="number"
                placeholder="Enter day (1 to 31)"
                value={formData.statementGenerationDate || ''}
                onChange={onChange('statementGenerationDate')}
                error={Boolean(errors.statementGenerationDate)}
                helperText={errors.statementGenerationDate || 'Day of month when your credit card statement is generated (1-31)'}
                fullWidth
                required
                disabled={submitting}
                size="small"
                inputProps={{ min: 1, max: 31, inputMode: 'numeric' }}
                sx={RequiredFieldCss}
              />
            )}

            <CaptchaComponent
              value={formData.captchaText}
              onChange={onChange('captchaText')}
              onCaptchaIdChange={onCaptchaIdChange}
              disabled={submitting}
              error={Boolean(errors.captchaText)}
              helperText={errors.captchaText}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 1.5, gap: 1 }}>
          <Button
            type="button"
            variant="outlined"
            color="error"
            size="small"
            disabled={submitting}
            onClick={onClose}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            size="small"
            disabled={submitting}
            startIcon={
              submitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <AddIcon fontSize="small" />
              )
            }
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            {submitting ? 'Adding...' : 'Add'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

AddPaymentAccountDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  formData: PropTypes.shape({
    bankName: PropTypes.string.isRequired,
    accountNumber: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    captchaText: PropTypes.string.isRequired,
  }).isRequired,
  errors: PropTypes.object.isRequired,
  submitting: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
  onCaptchaIdChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
};

export default React.memo(AddPaymentAccountDialog);
