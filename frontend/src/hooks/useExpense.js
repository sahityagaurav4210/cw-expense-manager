import { useState, useEffect, useCallback } from 'react';
import dayjs from 'dayjs';
import { getPaginatedExpensesApi, deleteExpenseApi } from '../services/expense.service';
import { getCategoriesApi } from '../services/category.service';
import { getUserPaymentAccountsApi } from '../services/user.service';
import { useUI } from '../context/UIContext';
import { useCreateExpenseDialog } from './useCreateExpenseDialog';
import { useBulkExpenseDialog } from './useBulkExpenseDialog';
import useAppMRTPagination from './core/useAppMRTPagination';

export const useExpense = () => {
  const { showAlert } = useUI();
  const mrtPagination = useAppMRTPagination();
  const accountMrtPagination = useAppMRTPagination();
  const creditCardMrtPagination = useAppMRTPagination();
  const [expenses, setExpenses] = useState([]);
  const [accountExpenses, setAccountExpenses] = useState([]);
  const [creditCardExpenses, setCreditCardExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [paymentAccounts, setPaymentAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [accountLoading, setAccountLoading] = useState(false);
  const [creditCardLoading, setCreditCardLoading] = useState(false);
  const [totalExpenseCount, setTotalExpenseCount] = useState(0);

  // Approach 1 - Budget Period Filtering states
  const [selectedBudgetId, setSelectedBudgetId] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(dayjs().format('YYYY-MM'));
  const [availableBudgets, setAvailableBudgets] = useState([]);
  const [budgetsLoaded, setBudgetsLoaded] = useState(false);
  const [activeBudget, setActiveBudget] = useState(null);

  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    heading: '',
    text: '',
    actionType: null, // 'CREATE' | 'UPDATE' | 'DELETE' | 'BULK_CREATE'
    targetExpense: null,
    loading: false,
  });

  const buildPeriodPayload = useCallback(
    (basePayload) => {
      const payload = {
        ...basePayload,
        budgetId: selectedBudgetId || 'active',
      };
      if (selectedBudgetId === 'month' && selectedMonth) {
        payload.from_date = dayjs(selectedMonth).startOf('month').format('YYYY-MM-DD');
        payload.to_date = dayjs(selectedMonth).endOf('month').format('YYYY-MM-DD');
      }
      return payload;
    },
    [selectedBudgetId, selectedMonth],
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const payload = buildPeriodPayload(mrtPagination.buildPayload());
      const [expRes, catRes, accRes] = await Promise.all([
        getPaginatedExpensesApi(payload),
        getCategoriesApi(),
        getUserPaymentAccountsApi().catch(() => ({ data: [] })),
      ]);

      setExpenses(expRes.data || []);
      mrtPagination.setTotalRecords(expRes.totalRecords || 0);
      setTotalExpenseCount(expRes?.totalRecords ?? 0);
      setBudgetsLoaded(true);
      if (expRes.availableBudgets) {
        setAvailableBudgets(expRes.availableBudgets);
      }
      if (expRes.activeBudget) {
        setActiveBudget(expRes.activeBudget);
      }
      setCategories(catRes.data || []);
      setPaymentAccounts(accRes.data || []);
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to load expenses data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [buildPeriodPayload, mrtPagination.buildPayload, mrtPagination.setTotalRecords, showAlert]);

  const fetchAccountExpenses = useCallback(async () => {
    setAccountLoading(true);
    try {
      const payload = {
        ...buildPeriodPayload(accountMrtPagination.buildPayload()),
        onlyWithPaymentAccount: true,
      };
      const expRes = await getPaginatedExpensesApi(payload);
      setAccountExpenses(expRes.data || []);
      accountMrtPagination.setTotalRecords(expRes.totalRecords || 0);
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to load card & bank account expenses.', 'error');
    } finally {
      setAccountLoading(false);
    }
  }, [buildPeriodPayload, accountMrtPagination.buildPayload, accountMrtPagination.setTotalRecords, showAlert]);

  const fetchCreditCardExpenses = useCallback(async () => {
    setCreditCardLoading(true);
    try {
      const payload = {
        ...buildPeriodPayload(creditCardMrtPagination.buildPayload()),
        onlyPendingCreditCardDues: true,
      };
      const expRes = await getPaginatedExpensesApi(payload);
      setCreditCardExpenses(expRes.data || []);
      creditCardMrtPagination.setTotalRecords(expRes.totalRecords || 0);
    } catch (err) {
      showAlert(err.response?.data?.message || 'Failed to load pending credit card dues.', 'error');
    } finally {
      setCreditCardLoading(false);
    }
  }, [buildPeriodPayload, creditCardMrtPagination.buildPayload, creditCardMrtPagination.setTotalRecords, showAlert]);

  const refreshAllExpenses = useCallback(() => {
    fetchData();
    fetchAccountExpenses();
    fetchCreditCardExpenses();
  }, [fetchData, fetchAccountExpenses, fetchCreditCardExpenses]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchCreditCardExpenses();
  }, [fetchCreditCardExpenses]);

  useEffect(() => {
    fetchAccountExpenses();
  }, [fetchAccountExpenses]);

  const handleBudgetChange = (e) => {
    const val = e.target.value;
    setSelectedBudgetId(val);
    mrtPagination.setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    accountMrtPagination.setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleMonthChange = (e) => {
    const val = e.target.value;
    setSelectedMonth(val);
    mrtPagination.setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    accountMrtPagination.setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleConfirmRequest = useCallback(({ heading, text, actionType, targetExpense = null }) => {
    setConfirmDialog({
      open: true,
      heading,
      text,
      actionType,
      targetExpense,
      loading: false,
    });
  }, []);

  const createDialog = useCreateExpenseDialog({
    onSuccess: refreshAllExpenses,
    onConfirmRequest: handleConfirmRequest,
    availableBudgets,
    budgetsLoaded,
    budgetsLoaded,
  });

  const bulkDialog = useBulkExpenseDialog({
    categories,
    onSuccess: refreshAllExpenses,
    onConfirmRequest: handleConfirmRequest,
  });

  const requestDeleteConfirmation = (expense) => {
    handleConfirmRequest({
      heading: 'Delete Expense',
      text: `Are you sure you want to delete expense record "${expense.name}"?`,
      actionType: 'DELETE',
      targetExpense: expense,
    });
  };

  const executeConfirmedAction = async () => {
    setConfirmDialog((prev) => ({ ...prev, loading: true }));
    try {
      if (confirmDialog.actionType === 'CREATE') {
        await createDialog.executeCreateExpense();
      } else if (confirmDialog.actionType === 'UPDATE') {
        await createDialog.executeUpdateExpense();
      } else if (confirmDialog.actionType === 'BULK_CREATE') {
        await bulkDialog.executeBulkCreateExpense();
      } else if (confirmDialog.actionType === 'DELETE' && confirmDialog.targetExpense) {
        await deleteExpenseApi(confirmDialog.targetExpense.id);
        showAlert('Expense deleted successfully!', 'success');
        refreshAllExpenses();
      }
    } catch (err) {
      showAlert(err.response?.data?.message || 'Operation failed.', 'error');
    } finally {
      setConfirmDialog({
        open: false,
        heading: '',
        text: '',
        actionType: null,
        targetExpense: null,
        loading: false,
      });
    }
  };

  return {
    expenses,
    totalExpenseCount,
    accountExpenses,
    categories,
    paymentAccounts,
    loading,
    accountLoading,
    fetchData: refreshAllExpenses,
    accountPagination: accountMrtPagination.pagination,
    setAccountPagination: accountMrtPagination.setPagination,
    accountSorting: accountMrtPagination.sorting,
    setAccountSorting: accountMrtPagination.setSorting,
    accountColumnFilters: accountMrtPagination.columnFilters,
    setAccountColumnFilters: accountMrtPagination.setColumnFilters,
    accountSearchText: accountMrtPagination.searchText,
    setAccountSearchText: accountMrtPagination.setSearchText,
    accountTotalRecords: accountMrtPagination.totalRecords,
    // Pending Credit Card Dues MRT state
    creditCardExpenses,
    creditCardLoading,
    creditCardPagination: creditCardMrtPagination.pagination,
    setCreditCardPagination: creditCardMrtPagination.setPagination,
    creditCardSorting: creditCardMrtPagination.sorting,
    setCreditCardSorting: creditCardMrtPagination.setSorting,
    creditCardColumnFilters: creditCardMrtPagination.columnFilters,
    setCreditCardColumnFilters: creditCardMrtPagination.setColumnFilters,
    creditCardSearchText: creditCardMrtPagination.searchText,
    setCreditCardSearchText: creditCardMrtPagination.setSearchText,
    creditCardTotalRecords: creditCardMrtPagination.totalRecords,
    // Pagination & MRT state from useAppMRTPagination
    pagination: mrtPagination.pagination,
    setPagination: mrtPagination.setPagination,
    sorting: mrtPagination.sorting,
    setSorting: mrtPagination.setSorting,
    columnFilters: mrtPagination.columnFilters,
    setColumnFilters: mrtPagination.setColumnFilters,
    searchText: mrtPagination.searchText,
    setSearchText: mrtPagination.setSearchText,
    totalRecords: mrtPagination.totalRecords,
    setTotalRecords: mrtPagination.setTotalRecords,
    // Period & Budget Filtering
    selectedBudgetId,
    setSelectedBudgetId,
    selectedMonth,
    setSelectedMonth,
    availableBudgets,
    activeBudget,
    handleBudgetChange,
    handleMonthChange,
    // Create Expense Dialog Hook values
    ...createDialog,
    // Bulk Expense Dialog Hook values
    ...bulkDialog,
    // Confirmation Dialog & Delete
    confirmDialog,
    setConfirmDialog,
    requestDeleteConfirmation,
    executeConfirmedAction,
  };
};
