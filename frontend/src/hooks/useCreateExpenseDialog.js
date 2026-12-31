import { useState, useCallback } from 'react';
import dayjs from 'dayjs';
import { createExpenseApi, updateExpenseApi } from '../services/expense.service';
import { expenseZodSchema, editExpenseZodSchema } from '../validators/zodSchemas';
import { useUI } from '../context/UIContext';

export const useCreateExpenseDialog = ({ onSuccess, onConfirmRequest, availableBudgets = [], budgetsLoaded = false }) => {
  const { showAlert } = useUI();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    short_description: '',
    amount: '',
    category_id: '',
    type: 'Variable',
    expense_date: dayjs().format('YYYY-MM-DD'),
    payment_mode: 'Cash',
    payment_account_id: '',
    transaction_ref_no: '',
    is_cc_payment: false,
    settled_expense_ids: [],
    captchaText: '',
  });
  const [billFile, setBillFile] = useState(null);
  const [isBillReady, setIsBillReady] = useState(true);
  const [captchaId, setCaptchaId] = useState('');
  const [errors, setErrors] = useState({});

  const handleChange = useCallback(
    (field) => (e) => {
      const value = e?.target?.type === 'checkbox' ? e.target.checked : e?.target?.value;
      setFormData((prev) => {
        if (field === 'payment_mode' && value === 'Credit Card') {
          return { ...prev, payment_mode: value, is_cc_payment: false };
        }
        return { ...prev, [field]: value };
      });

      setErrors((prev) => (prev[field] ? { ...prev, [field]: null } : prev));
    },
    []
  );

  const handleOpenModal = () => {
    setEditingExpense(null);
    setFormData({
      name: '',
      short_description: '',
      amount: '',
      category_id: '',
      type: 'Variable',
      expense_date: dayjs().format('YYYY-MM-DD'),
      payment_mode: 'Cash',
      payment_account_id: '',
      transaction_ref_no: '',
      is_cc_payment: false,
      captchaText: '',
    });
    setBillFile(null);
    setIsBillReady(true);
    setErrors({});
    setModalOpen(true);
  };

  const handleOpenEditModal = (expense) => {
    setEditingExpense(expense);
    setFormData({
      name: expense.name || '',
      short_description: expense.short_description || '',
      amount: expense.amount !== undefined ? String(expense.amount) : '',
      category_id: expense.category_id
        ? String(expense.category_id)
        : expense.Category?.id
          ? String(expense.Category.id)
          : '',
      type: expense.type || 'Variable',
      expense_date: expense.expense_date ? dayjs(expense.expense_date).format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
      payment_mode: expense.payment_mode || 'Cash',
      payment_account_id: expense.payment_account_id ? String(expense.payment_account_id) : '',
      transaction_ref_no: expense.transaction_ref_no || '',
      is_cc_payment: Boolean(expense.is_cc_payment),
      captchaText: '',
    });
    setBillFile(null);
    setIsBillReady(true);
    setErrors({});
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingExpense(null);
    setBillFile(null);
    setIsBillReady(true);
    setErrors({});
  };

  const handleKeyDownNumber = (e) => {
    if (['e', 'E', '+', '-'].includes(e.key)) {
      e.preventDefault();
    }
  };

  const requestCreateConfirmation = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const targetDate = formData.expense_date || dayjs().format('YYYY-MM-DD');
    const hasBudgetForDate =
      !budgetsLoaded ||
      availableBudgets.some((b) => b.from_date && b.to_date && targetDate >= b.from_date && targetDate <= b.to_date);
    if (!hasBudgetForDate) {
      showAlert(`No budget found for ${dayjs(targetDate).format('MMMM YYYY')}. Please create a budget for this period first.`, 'error');
      return;
    }
    if (!isBillReady) {
      showAlert('Please wait for the bill file upload to complete processing.', 'warning');
      return;
    }
    if (
      formData.is_cc_payment &&
      formData.payment_mode !== 'Credit Card' &&
      (!Array.isArray(formData.settled_expense_ids) || formData.settled_expense_ids.length === 0)
    ) {
      showAlert('Please select at least one Credit Card due to settle.', 'error');
      return;
    }

    const schema = editingExpense ? editExpenseZodSchema : expenseZodSchema;
    const result = schema.safeParse(formData);
    if (!result.success) {
      const formatted = {};
      result.error.errors.forEach((err) => (formatted[err.path[0]] = err.message));
      setErrors(formatted);
      showAlert('Please fix validation errors.', 'error');
      return;
    }

    if (onConfirmRequest) {
      if (editingExpense) {
        onConfirmRequest({
          heading: 'Update Expense Record',
          text: `Confirm updating expense "${formData.name}" (₹${parseFloat(formData.amount).toLocaleString('en-IN')})?`,
          actionType: 'UPDATE',
          targetExpense: editingExpense,
        });
      } else {
        onConfirmRequest({
          heading: 'Add Expense Record',
          text: `Confirm adding expense "${formData.name}" of amount ₹${parseFloat(formData.amount).toLocaleString(
            'en-IN',
          )}${billFile ? ' with attached bill' : ''}?`,
          actionType: 'CREATE',
        });
      }
    }
  };

  const executeCreateExpense = async () => {
    const payload = new FormData();
    payload.append('name', formData.name);
    if (formData.short_description && formData.short_description.trim()) {
      payload.append('short_description', formData.short_description.trim());
    }
    payload.append('amount', formData.amount);
    if (formData.category_id) {
      payload.append('category_id', formData.category_id);
    }
    payload.append('type', formData.type);
    payload.append('expense_date', formData.expense_date);
    payload.append('payment_mode', formData.payment_mode || 'Cash');
    if (formData.payment_account_id) {
      payload.append('payment_account_id', formData.payment_account_id);
    }
    if (formData.transaction_ref_no && formData.transaction_ref_no.trim()) {
      payload.append('transaction_ref_no', formData.transaction_ref_no.trim());
    }
    payload.append('is_cc_payment', formData.is_cc_payment ? 'true' : 'false');
    if (formData.is_cc_payment && Array.isArray(formData.settled_expense_ids) && formData.settled_expense_ids.length > 0) {
      payload.append('settled_expense_ids', JSON.stringify(formData.settled_expense_ids));
    }
    payload.append('captchaText', formData.captchaText);
    if (captchaId) {
      payload.append('captchaId', captchaId);
    }
    if (billFile) {
      payload.append('bill', billFile);
    }

    await createExpenseApi(payload);
    showAlert('Expense recorded successfully!', 'success');
    handleCloseModal();
    if (onSuccess) onSuccess();
  };

  const executeUpdateExpense = async () => {
    if (!editingExpense) return;
    const payload = new FormData();
    payload.append('name', formData.name);
    payload.append('short_description', (formData.short_description || '').trim());
    payload.append('amount', formData.amount);
    if (formData.category_id) {
      payload.append('category_id', formData.category_id);
    }
    payload.append('type', formData.type);
    payload.append('expense_date', formData.expense_date);
    payload.append('payment_mode', formData.payment_mode || 'Cash');
    payload.append('payment_account_id', formData.payment_account_id || '');
    payload.append('transaction_ref_no', (formData.transaction_ref_no || '').trim());
    payload.append('is_cc_payment', formData.is_cc_payment ? 'true' : 'false');
    if (formData.captchaText) {
      payload.append('captchaText', formData.captchaText);
    }
    if (captchaId) {
      payload.append('captchaId', captchaId);
    }
    if (billFile) {
      payload.append('bill', billFile);
    }

    await updateExpenseApi(editingExpense.id, payload);
    showAlert('Expense updated successfully!', 'success');
    handleCloseModal();
    if (onSuccess) onSuccess();
  };

  return {
    modalOpen,
    isEdit: Boolean(editingExpense),
    editingExpense,
    formData,
    billFile,
    setBillFile,
    isBillReady,
    setIsBillReady,
    captchaId,
    setCaptchaId,
    errors,
    handleChange,
    handleOpenModal,
    handleOpenEditModal,
    handleCloseModal,
    handleKeyDownNumber,
    requestCreateConfirmation,
    executeCreateExpense,
    executeUpdateExpense,
  };
};
