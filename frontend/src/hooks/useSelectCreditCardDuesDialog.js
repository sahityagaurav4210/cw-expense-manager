import { useState, useCallback, useMemo } from 'react';
import { getPaginatedExpensesApi } from '../services/expense.service';
import { useUI } from '../context/UIContext';

export const useSelectCreditCardDuesDialog = () => {
  const { showAlert } = useUI();
  const [open, setOpen] = useState(false);
  const [dues, setDues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const handleOpen = useCallback(
    async (initialSelectedIds = []) => {
      setOpen(true);
      setSelectedIds(Array.isArray(initialSelectedIds) ? initialSelectedIds : []);
      setLoading(true);
      try {
        const res = await getPaginatedExpensesApi({
          page: 0,
          size: 100,
          onlyPendingCreditCardDues: true,
          budgetId: 'active',
        });
        setDues(res?.data || []);
      } catch (err) {
        showAlert(err.response?.data?.message || 'Failed to load pending credit card dues.', 'error');
        setDues([]);
      } finally {
        setLoading(false);
      }
    },
    [showAlert],
  );

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  const handleToggle = useCallback((id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectedIds(dues.map((d) => d.id));
  }, [dues]);

  const handleClearAll = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const selectedTotal = useMemo(() => {
    const idSet = new Set(selectedIds);
    return dues.reduce((sum, item) => (idSet.has(item.id) ? sum + (parseFloat(item.amount) || 0) : sum), 0);
  }, [dues, selectedIds]);

  return {
    open,
    dues,
    loading,
    selectedIds,
    selectedTotal,
    handleOpen,
    handleClose,
    handleToggle,
    handleSelectAll,
    handleClearAll,
  };
};
