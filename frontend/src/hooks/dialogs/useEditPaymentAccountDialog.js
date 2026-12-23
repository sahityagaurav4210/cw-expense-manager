import { useState, useCallback } from 'react';
import { updateUserPaymentAccountApi } from '../../services/user.service';
import { useUI } from '../../context/UIContext';

export const useEditPaymentAccountDialog = ({ onSuccess } = {}) => {
  const { showAlert } = useUI();
  const [open, setOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [formData, setFormData] = useState({
    bankName: '',
    type: 'bank_account',
    statementGenerationDate: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleOpen = useCallback((account) => {
    if (!account) return;
    setEditingAccount(account);
    setFormData({
      bankName: account.bank_name || '',
      type: account.type || 'bank_account',
      statementGenerationDate: account.statement_generation_date
        ? String(account.statement_generation_date)
        : '',
    });
    setErrors({});
    setOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    if (submitting) return;
    setOpen(false);
    setEditingAccount(null);
  }, [submitting]);

  const handleChange = useCallback((field) => (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: '' } : prev));
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!editingAccount?.id) return;

      const validationErrors = {};
      const bankName = String(formData.bankName || '').trim();
      if (!bankName) {
        validationErrors.bankName = 'Bank name is required';
      }
      if (!formData.type) {
        validationErrors.type = 'Please select a type';
      }
      if (formData.type === 'credit_prepaid_card') {
        const day = parseInt(String(formData.statementGenerationDate || ''), 10);
        if (Number.isNaN(day) || day < 1 || day > 31) {
          validationErrors.statementGenerationDate = 'Please enter a valid day between 1 and 31';
        }
      }

      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }

      setSubmitting(true);
      try {
        const res = await updateUserPaymentAccountApi(editingAccount.id, {
          bank_name: bankName,
          type: formData.type,
          statement_generation_date:
            formData.type === 'credit_prepaid_card'
              ? parseInt(String(formData.statementGenerationDate), 10)
              : null,
        });
        showAlert(res?.message || 'Account / Card updated successfully.', 'success');
        setOpen(false);
        setEditingAccount(null);
        if (onSuccess) onSuccess(res?.data);
      } catch (err) {
        showAlert(err.response?.data?.message || 'Failed to update account / card.', 'error');
      } finally {
        setSubmitting(false);
      }
    },
    [editingAccount, formData, onSuccess, showAlert],
  );

  return {
    open,
    editingAccount,
    formData,
    errors,
    submitting,
    handleOpen,
    handleClose,
    handleChange,
    handleSubmit,
  };
};
