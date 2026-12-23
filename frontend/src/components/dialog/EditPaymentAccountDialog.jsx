import React from 'react';
import PropTypes from 'prop-types';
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
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import PaperComponent from '../core/PaperComponent';
import AppDialogTitle from '../core/AppDialogTitle';
import useAppCss from '../../hooks/css/useAppCss';

const EditPaymentAccountDialog = ({
  open,
  formData,
  errors,
  submitting,
  onClose,
  onChange,
  onSubmit,
}) => {
  const { RequiredFieldCss } = useAppCss();

  if (!open) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth PaperComponent={PaperComponent}>
      <AppDialogTitle
        title="Edit Bank Account / Card"
        onClose={onClose}
        Icon={<EditIcon sx={{ color: 'white' }} />}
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

            {formData.type === 'credit_prepaid_card' && (
              <TextField
                label="Statement Generation Date (Day of Month)"
                type="number"
                placeholder="Enter day (1 to 31)"
                value={formData.statementGenerationDate || ''}
                onChange={onChange('statementGenerationDate')}
                error={Boolean(errors.statementGenerationDate)}
                helperText={
                  errors.statementGenerationDate ||
                  'Day of month when your credit card statement is generated (1-31)'
                }
                fullWidth
                required
                disabled={submitting}
                size="small"
                inputProps={{ min: 1, max: 31, inputMode: 'numeric' }}
                sx={RequiredFieldCss}
              />
            )}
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
            startIcon={<CloseIcon fontSize="small" />}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            size="small"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <SaveIcon fontSize="small" />}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            {submitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

EditPaymentAccountDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  formData: PropTypes.object.isRequired,
  errors: PropTypes.object.isRequired,
  submitting: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
};

export default React.memo(EditPaymentAccountDialog);
