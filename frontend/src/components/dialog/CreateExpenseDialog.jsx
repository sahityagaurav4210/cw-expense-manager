import React, { useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Autocomplete,
  Alert,
  Divider,
  InputAdornment,
  useTheme,
} from '@mui/material';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import EditIcon from '@mui/icons-material/Edit';
import { DatePicker } from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import CaptchaComponent from '../core/CaptchaComponent';
import PaperComponent from '../core/PaperComponent';
import FileUploaderV2 from '../core/FileUploaderV2';
import AppDialogTitle from '../core/AppDialogTitle';
import OptionCard from '../core/OptionCard';
import FieldInfoTooltip from '../core/FieldInfoTooltip';
import useAppCss from '../../hooks/useAppCss';
import Notes from '../core/Notes';
import { CREATE_EXPENSE_TOOLTIPS } from '../../app/tooltips/createExpenseDialog';
import SelectCreditCardDuesDialog from './SelectCreditCardDuesDialog';
import { useSelectCreditCardDuesDialog } from '../../hooks/useSelectCreditCardDuesDialog';

const PAYMENT_MODES = ['Cash', 'UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Bank Transfer'];

const ACCOUNT_TYPE_LABELS = {
  bank_account: 'Bank Account',
  credit_prepaid_card: 'Credit / Prepaid Card',
  debit_card: 'Debit Card',
};

const CreateExpenseDialog = ({
  open,
  onClose,
  isEdit = false,
  editingExpense = null,
  formData,
  errors,
  categories = [],
  paymentAccounts = [],
  availableBudgets = [],
  budgetsLoaded = false,
  billFile,
  setBillFile,
  setIsBillReady,
  setCaptchaId,
  handleChange,
  handleKeyDownNumber,
  onSubmit,
}) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const selectDuesDialog = useSelectCreditCardDuesDialog();
  const targetDate = formData.expense_date || dayjs().format('YYYY-MM-DD');
  const hasBudgetForDate = useMemo(
    () =>
      !budgetsLoaded ||
      availableBudgets.some((b) => b.from_date && b.to_date && targetDate >= b.from_date && targetDate <= b.to_date),
    [budgetsLoaded, availableBudgets, targetDate]
  );
  const activeCategories = useMemo(
    () => categories.filter((c) => c.active_flag && !c.delete_flag),
    [categories]
  );
  const selectedCategory = useMemo(
    () => activeCategories.find((c) => String(c.id) === String(formData.category_id)) || null,
    [activeCategories, formData.category_id]
  );
  const selectedPaymentAccount = useMemo(
    () => paymentAccounts.find((acc) => String(acc.id) === String(formData.payment_account_id)) || null,
    [paymentAccounts, formData.payment_account_id]
  );
  const isCashPayment = (formData.payment_mode || 'Cash') === 'Cash';
  const { RequiredFieldCss } = useAppCss();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperComponent={PaperComponent}>
      <AppDialogTitle
        title={isEdit ? 'Edit Expense Item' : 'Record Expense Item'}
        onClose={onClose}
        Icon={isEdit ? <EditIcon sx={{ color: 'white' }} /> : <ReceiptLongIcon sx={{ color: 'white' }} />}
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
            {/* Expense Name */}
            <TextField
              label="Expense Name"
              type="text"
              fullWidth
              required
              value={formData.name}
              onChange={handleChange('name')}
              onBlur={() => {
                if (typeof formData.name === 'string') {
                  const trimmed = formData.name.trim();
                  if (trimmed !== formData.name) {
                    handleChange('name')({ target: { value: trimmed } });
                  }
                }
              }}
              error={Boolean(errors.name)}
              helperText={errors.name || 'Enter a short title for this expense (e.g., Groceries, Electricity Bill)'}
              inputProps={{ minLength: 3, maxLength: 100 }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <FieldInfoTooltip title={CREATE_EXPENSE_TOOLTIPS.name} />
                  </InputAdornment>
                ),
              }}
              sx={RequiredFieldCss}
            />

            {/* Expense Short Description (Optional) */}
            <TextField
              label="Expense Short Description (Optional)"
              type="text"
              fullWidth
              multiline
              value={formData.short_description || ''}
              onChange={handleChange('short_description')}
              error={Boolean(errors.short_description)}
              helperText={errors.short_description || 'Add any brief note or details about this expense'}
              inputProps={{ maxLength: 250 }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <FieldInfoTooltip title={CREATE_EXPENSE_TOOLTIPS.short_description} />
                  </InputAdornment>
                ),
              }}
            />

            {/* Expense Amount */}
            <TextField
              label="Expense Amount (₹)"
              type="number"
              fullWidth
              required
              value={formData.amount}
              onChange={handleChange('amount')}
              onKeyDown={handleKeyDownNumber}
              error={Boolean(errors.amount)}
              helperText={
                formData.is_cc_payment && formData.payment_mode !== 'Credit Card'
                  ? errors.amount || 'Auto-filled from selected Credit Card dues (manual entry disabled)'
                  : errors.amount || 'Numbers only, no scientific notation'
              }
              InputProps={{
                readOnly: Boolean(formData.is_cc_payment && formData.payment_mode !== 'Credit Card'),
                endAdornment: (
                  <InputAdornment position="end">
                    <FieldInfoTooltip title={CREATE_EXPENSE_TOOLTIPS.amount} />
                  </InputAdornment>
                ),
              }}
              sx={RequiredFieldCss}
            />

            {/* Payment Mode Selection */}
            <TextField
              select
              label="Payment Mode"
              fullWidth
              required
              value={formData.payment_mode || 'Cash'}
              onChange={(e) => {
                handleChange('payment_mode')(e);
                if (e.target.value === 'Cash') {
                  handleChange('payment_account_id')({ target: { value: '' } });
                  handleChange('transaction_ref_no')({ target: { value: '' } });
                }
              }}
              error={Boolean(errors.payment_mode)}
              helperText={errors.payment_mode || 'Choose how this expense was paid'}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end" sx={{ mr: 2.5 }}>
                    <FieldInfoTooltip title={CREATE_EXPENSE_TOOLTIPS.payment_mode} />
                  </InputAdornment>
                ),
              }}
              sx={RequiredFieldCss}
            >
              {PAYMENT_MODES.map((mode) => (
                <MenuItem key={mode} value={mode}>
                  {mode}
                </MenuItem>
              ))}
            </TextField>

            {/* Bank Account / Card (Optional) */}
            <Autocomplete
              disabled={isCashPayment}
              options={paymentAccounts}
              getOptionLabel={(option) =>
                `${option.bank_name} (${option.account_number}) — ${ACCOUNT_TYPE_LABELS[option.type] || option.type}`
              }
              isOptionEqualToValue={(option, value) => String(option.id) === String(value.id)}
              value={isCashPayment ? null : selectedPaymentAccount}
              onChange={(event, newValue) => {
                handleChange('payment_account_id')({
                  target: { value: newValue ? String(newValue.id) : '' },
                });
              }}
              noOptionsText="No bank accounts or cards"
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Bank Account / Card (Optional)"
                  error={Boolean(errors.payment_account_id)}
                  helperText={
                    isCashPayment
                      ? 'Not applicable for Cash payments'
                      : errors.payment_account_id || 'Select from your saved bank accounts or cards'
                  }
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {params.InputProps.endAdornment}
                        <FieldInfoTooltip
                          title={
                            isCashPayment
                              ? CREATE_EXPENSE_TOOLTIPS.payment_account_id_cash
                              : CREATE_EXPENSE_TOOLTIPS.payment_account_id
                          }
                        />
                      </>
                    ),
                  }}
                />
              )}
            />

            {/* Transaction Number / UPI Reference No. (Optional) */}
            <TextField
              label="Transaction Number / UPI Reference No. (Optional)"
              type="text"
              fullWidth
              disabled={isCashPayment}
              value={isCashPayment ? '' : formData.transaction_ref_no || ''}
              onChange={handleChange('transaction_ref_no')}
              error={Boolean(errors.transaction_ref_no)}
              helperText={
                isCashPayment
                  ? 'Not applicable for Cash payments'
                  : errors.transaction_ref_no || 'Optional transaction ID or UPI reference number (max 100 chars)'
              }
              inputProps={{ maxLength: 100 }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <FieldInfoTooltip
                      title={
                        isCashPayment
                          ? CREATE_EXPENSE_TOOLTIPS.transaction_ref_no_cash
                          : CREATE_EXPENSE_TOOLTIPS.transaction_ref_no
                      }
                    />
                  </InputAdornment>
                ),
              }}
            />

            {/* Credit Card Spend Alert */}
            {formData.payment_mode === 'Credit Card' && (
              <Alert severity="info" sx={{ borderRadius: 2 }}>
                <Typography variant="caption" display="block">
                  <strong>Credit Card Spend:</strong> This expense does not immediately deduct from your allocated budget
                  cash flow. It sums up into your <strong>pending credit card dues</strong> until settled by a Credit Card
                  Bill Payment.
                </Typography>
              </Alert>
            )}

            {/* Credit Card Bill Payment Option Card */}
            {formData.payment_mode !== 'Credit Card' && (
              <Box display="flex" alignItems="center" gap={1}>
                <OptionCard
                  checked={Boolean(formData.is_cc_payment)}
                  onClick={() =>
                    handleChange('is_cc_payment')({
                      target: { type: 'checkbox', checked: !formData.is_cc_payment },
                    })
                  }
                  label="This is a Credit Card Bill Payment (Settles pending CC dues)"
                  sx={{ width: '100%', py: 1 }}
                />
                <FieldInfoTooltip title={CREATE_EXPENSE_TOOLTIPS.is_cc_payment} />
              </Box>
            )}

            {formData.is_cc_payment && formData.payment_mode !== 'Credit Card' && (
              <Alert
                severity="success"
                sx={{ borderRadius: 2 }}
                action={
                  <Button
                    color="inherit"
                    size="small"
                    variant="outlined"
                    onClick={() => selectDuesDialog.handleOpen(formData.settled_expense_ids || [])}
                    sx={{ textTransform: 'none', fontWeight: 700, whiteSpace: 'nowrap' }}
                  >
                    {formData.settled_expense_ids?.length > 0
                      ? `${formData.settled_expense_ids.length} Selected`
                      : 'Select Dues'}
                  </Button>
                }
              >
                <Typography variant="caption" display="block">
                  {formData.settled_expense_ids?.length > 0
                    ? `${formData.settled_expense_ids.length} credit card expense(s) selected for settlement.`
                    : 'Click "Select Dues" to choose specific credit card expenses to settle.'}
                </Typography>
              </Alert>
            )}

            {/* Expense Category (Autocomplete from Master) */}
            <Autocomplete
              options={activeCategories}
              getOptionLabel={(option) => option.name || 'Not Defined'}
              value={selectedCategory}
              onChange={(event, newValue) => {
                handleChange('category_id')({
                  target: { value: newValue ? String(newValue.id) : '' },
                });
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Expense Category (Optional)"
                  helperText="Defaults to Not Defined option"
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {params.InputProps.endAdornment}
                        <FieldInfoTooltip title={CREATE_EXPENSE_TOOLTIPS.category_id} />
                      </>
                    ),
                  }}
                />
              )}
            />

            {/* Expense Type (Fixed vs Variable) */}
            <TextField
              select
              label="Expense Type"
              fullWidth
              required
              value={formData.type}
              onChange={handleChange('type')}
              error={Boolean(errors.type)}
              helperText={errors.type}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end" sx={{ mr: 2.5 }}>
                    <FieldInfoTooltip title={CREATE_EXPENSE_TOOLTIPS.type} />
                  </InputAdornment>
                ),
              }}
              sx={RequiredFieldCss}
            >
              <MenuItem value="Fixed">Fixed Expense</MenuItem>
              <MenuItem value="Variable">Variable Expense</MenuItem>
            </TextField>

            {/* Expense Date */}
            <DatePicker
              label="Expense Date (Optional)"
              format="YYYY-MM-DD"
              value={formData.expense_date ? dayjs(formData.expense_date) : null}
              onChange={(date) => {
                const formatted = date ? dayjs(date).format('YYYY-MM-DD') : '';
                handleChange('expense_date')({
                  target: { value: formatted },
                });
              }}
              slotProps={{
                textField: {
                  fullWidth: true,
                  size: 'small',
                  InputProps: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <FieldInfoTooltip title={CREATE_EXPENSE_TOOLTIPS.expense_date} />
                      </InputAdornment>
                    ),
                  },
                },
              }}
            />

            {!hasBudgetForDate && (
              <Alert
                severity="error"
                action={
                  <Button
                    color="inherit"
                    size="small"
                    onClick={() => {
                      onClose();
                      navigate('/budget');
                    }}
                    sx={{ fontWeight: 700, textTransform: 'none', whiteSpace: 'nowrap' }}
                  >
                    Create Budget
                  </Button>
                }
                sx={{ borderRadius: 2 }}
              >
                No budget found for <strong>{dayjs(targetDate).format('MMMM YYYY')}</strong> ({targetDate}). Please create a
                budget for this period first before adding an expense.
              </Alert>
            )}

            {/* Existing bill notice for Edit mode */}
            {isEdit && editingExpense?.bill_url && (
              <Box p={1.5} bgcolor="#f8fafc" borderRadius={2} border="1px solid #e2e8f0">
                <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">
                  Currently Attached Receipt:
                </Typography>

                <Typography variant="body2" fontWeight={700} color="primary.main">
                  {editingExpense.bill_original_name || 'Existing Receipt File'}
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  Upload a new file below if you wish to replace it.
                </Typography>
              </Box>
            )}

            {/* Bill / Receipt Upload using FileUploaderV2 */}
            <Box>
              <Typography variant="body2" fontWeight={600} color="primary" mb={1}>
                {isEdit && editingExpense?.bill_url
                  ? 'Replace Bill / Receipt (Optional - PDF, JPG, PNG up to 5MB)'
                  : 'Attach Bill / Receipt (Optional - PDF, JPG, PNG up to 5MB)'}
              </Typography>
              <FileUploaderV2
                accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                maxSizeMB={5}
                label="Drag & drop bill or click to browse"
                onFileChange={(file) => setBillFile(file)}
                onReadyChange={(ready) => setIsBillReady(ready)}
              />
              {billFile && (
                <Box display="flex" justifyContent="flex-end" mt={0.5}>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => {
                      setBillFile(null);
                      setIsBillReady(true);
                    }}
                  >
                    Clear Attached File
                  </Button>
                </Box>
              )}
            </Box>

            {/* CAPTCHA (Required only for new expense creation) */}
            {!isEdit && (
              <CaptchaComponent
                value={formData.captchaText}
                onChange={handleChange('captchaText')}
                onCaptchaIdChange={setCaptchaId}
                error={Boolean(errors.captchaText)}
                helperText={errors.captchaText}
              />
            )}
          </Box>

          <Divider />

          <Notes note="All the fields marked with asterisk (*) are mandatory." noteColor={theme.palette.secondary.main} />
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={onClose} variant="outlined" color="secondary">
            Cancel
          </Button>

          <Button type="submit" variant="contained" color="primary" disabled={!hasBudgetForDate}>
            {isEdit ? 'Update Expense' : 'Save Expense'}
          </Button>
        </DialogActions>
      </Box>

      <SelectCreditCardDuesDialog
        open={selectDuesDialog.open}
        dues={selectDuesDialog.dues}
        loading={selectDuesDialog.loading}
        selectedIds={selectDuesDialog.selectedIds}
        selectedTotal={selectDuesDialog.selectedTotal}
        onToggle={selectDuesDialog.handleToggle}
        onSelectAll={selectDuesDialog.handleSelectAll}
        onClearAll={selectDuesDialog.handleClearAll}
        onClose={selectDuesDialog.handleClose}
        onConfirm={(ids, total) => {
          handleChange('settled_expense_ids')({ target: { value: ids } });
          if (total > 0) {
            handleChange('amount')({ target: { value: String(total.toFixed(2)) } });
          }
          selectDuesDialog.handleClose();
        }}
      />
    </Dialog>
  );
};

export default React.memo(CreateExpenseDialog);
