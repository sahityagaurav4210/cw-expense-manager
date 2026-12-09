import { useState, useCallback } from 'react';
import { getExpenseByIdApi } from '../../services/expense.service';
import { useUI } from '../../context/UIContext';

export const useViewExpenseDialog = () => {
  const { showAlert } = useUI();
  const [open, setOpen] = useState(false);
  const [expense, setExpense] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleOpen = useCallback(
    async (expenseRecord) => {
      if (!expenseRecord?.id) return;
      setOpen(true);
      setLoading(true);
      setExpense(null);

      try {
        const res = await getExpenseByIdApi(expenseRecord.id);
        if (res.status === 'success' && res.data) {
          setExpense(res.data);
        } else {
          throw new Error(res.message || 'Failed to load expense details');
        }
      } catch (error) {
        showAlert(
          error.response?.data?.message || error.message || 'Failed to load expense details',
          'error',
        );
        setOpen(false);
      } finally {
        setLoading(false);
      }
    },
    [showAlert],
  );

  const handleClose = useCallback(() => {
    setOpen(false);
    setExpense(null);
    setLoading(false);
  }, []);

  return {
    open,
    expense,
    loading,
    handleOpen,
    handleClose,
  };
};
