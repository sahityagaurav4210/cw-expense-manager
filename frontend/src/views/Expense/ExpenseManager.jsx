import React from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Stack,
  useMediaQuery,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  TextField,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { MaterialReactTable, useMaterialReactTable } from 'material-react-table';
import { useExpense } from '../../hooks/useExpense';
import { useExpenseColumns } from '../../hooks/mrt/useExpenseColumns';
import ConfirmationDialog from '../../components/core/ConfirmationDialog';
import CreateExpenseDialog from '../../components/dialog/CreateExpenseDialog';
import BulkExpenseDialog from '../../components/dialog/BulkExpenseDialog';
import ViewExpenseDialog from '../../components/dialog/ViewExpenseDialog';
import { useViewExpenseDialog } from '../../hooks/dialog/useViewExpenseDialog';
import useAppCss from '../../hooks/css/useAppCss';

const ExpenseManager = () => {
  const { GlobalTableCss, GlobalPaperCss } = useAppCss();
  const {
    expenses,
    totalExpenseCount,
    accountExpenses,
    creditCardExpenses,
    categories,
    paymentAccounts,
    loading,
    accountLoading,
    creditCardLoading,
    // Pagination & MRT state
    pagination,
    setPagination,
    sorting,
    setSorting,
    columnFilters,
    setColumnFilters,
    searchText,
    setSearchText,
    totalRecords,
    // Card & Bank Account MRT state
    accountPagination,
    setAccountPagination,
    accountSorting,
    setAccountSorting,
    accountColumnFilters,
    setAccountColumnFilters,
    accountSearchText,
    setAccountSearchText,
    accountTotalRecords,
    // Pending Credit Card Dues MRT state
    creditCardPagination,
    setCreditCardPagination,
    creditCardSorting,
    setCreditCardSorting,
    creditCardColumnFilters,
    setCreditCardColumnFilters,
    creditCardSearchText,
    setCreditCardSearchText,
    creditCardTotalRecords,
    // Period & Budget Filtering
    selectedBudgetId,
    selectedMonth,
    availableBudgets,
    budgetsLoaded,
    activeBudget,
    handleBudgetChange,
    handleMonthChange,
    // Single Expense Dialog
    modalOpen,
    isEdit,
    editingExpense,
    formData,
    billFile,
    setBillFile,
    setIsBillReady,
    setCaptchaId,
    errors,
    handleChange,
    handleOpenModal,
    handleOpenEditModal,
    handleCloseModal,
    handleKeyDownNumber,
    requestCreateConfirmation,
    // Bulk Expense Dialog
    bulkModalOpen,
    bulkFile,
    isBulkFileReady,
    setIsBulkFileReady,
    isPreviewLoading,
    bulkParsedRows,
    bulkValidationErrors,
    bulkParseError,
    bulkCaptcha,
    setBulkCaptchaId,
    bulkErrors,
    handleOpenBulkModal,
    handleCloseBulkModal,
    handleBulkFileChange,
    handleClearBulkFile,
    handleBulkCaptchaChange,
    handleDownloadBulkTemplate,
    requestBulkCreateConfirmation,
    // Shared Confirmation & Table Actions
    confirmDialog,
    setConfirmDialog,
    requestDeleteConfirmation,
    executeConfirmedAction,
    fetchData,
  } = useExpense();

  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const viewDialog = useViewExpenseDialog();

  const columns = useExpenseColumns({
    onView: viewDialog.handleOpen,
    onEdit: handleOpenEditModal,
    onDelete: requestDeleteConfirmation,
    onBillUploaded: fetchData,
  });

  const sharedTableOptions = {
    columns,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    enableColumnActions: true,
    enableColumnFilters: true,
    enablePagination: true,
    enableSorting: true,
    muiTablePaperProps: { elevation: 2, sx: { borderRadius: 3 } },
    ...GlobalTableCss,
  };

  const table = useMaterialReactTable({
    ...sharedTableOptions,
    data: expenses,
    rowCount: totalRecords,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onColumnFiltersChange: (updater) => {
      setColumnFilters(updater);
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    onGlobalFilterChange: (updater) => {
      setSearchText(updater);
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    state: {
      isLoading: loading,
      pagination,
      sorting,
      columnFilters,
      globalFilter: searchText,
    },
  });

  const creditCardTable = useMaterialReactTable({
    ...sharedTableOptions,
    data: creditCardExpenses,
    rowCount: creditCardTotalRecords,
    onPaginationChange: setCreditCardPagination,
    onSortingChange: setCreditCardSorting,
    onColumnFiltersChange: (updater) => {
      setCreditCardColumnFilters(updater);
      setCreditCardPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    onGlobalFilterChange: (updater) => {
      setCreditCardSearchText(updater);
      setCreditCardPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    state: {
      isLoading: creditCardLoading,
      pagination: creditCardPagination,
      sorting: creditCardSorting,
      columnFilters: creditCardColumnFilters,
      globalFilter: creditCardSearchText,
    },
  });

  const accountTable = useMaterialReactTable({
    ...sharedTableOptions,
    data: accountExpenses,
    rowCount: accountTotalRecords,
    onPaginationChange: setAccountPagination,
    onSortingChange: setAccountSorting,
    onColumnFiltersChange: (updater) => {
      setAccountColumnFilters(updater);
      setAccountPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    onGlobalFilterChange: (updater) => {
      setAccountSearchText(updater);
      setAccountPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    state: {
      isLoading: accountLoading,
      pagination: accountPagination,
      sorting: accountSorting,
      columnFilters: accountColumnFilters,
      globalFilter: accountSearchText,
    },
  });

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Paper variant="elevation" elevation={3} sx={GlobalPaperCss}>
        {/* Header Title */}
        <Box display="flex" alignItems="center" gap={1} mb={2}>
          <ReceiptLongIcon color="primary" sx={{ fontSize: 32 }} />
          <Box>
            <Typography variant="h5" fontWeight={700} color="primary.main">
              Expense Management
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {activeBudget
                ? `Active Budget Period: ${activeBudget.from_date} to ${activeBudget.to_date} (${totalRecords} record${totalRecords === 1 ? '' : 's'})`
                : `Track and log individual or bulk expenditure items (${totalRecords} record${totalRecords === 1 ? '' : 's'})`}
            </Typography>
          </Box>
        </Box>

        {/* Action Buttons - Left Aligned above Filter Period, Responsive */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          justifyContent="flex-end"
          spacing={1.5}
          mb={2}
          flexWrap="wrap"
        >
          <Button
            variant="outlined"
            color="primary"
            startIcon={<UploadFileIcon />}
            onClick={handleOpenBulkModal}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            {isMobile ? 'Bulk Upload' : 'Bulk Upload Expenses'}
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenModal}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            {isMobile ? 'Add' : 'Add New Expense'}
          </Button>
        </Stack>

        {/* Period / Budget Filter Toolbar */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          justifyContent="space-between"
          mb={2}
          p={1.5}
          bgcolor="#f8fafc"
          borderRadius={2}
          border="1px solid #e2e8f0"
        >
          <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
            <Typography variant="body2" fontWeight={600} color="text.secondary">
              Filter Period:
            </Typography>
            <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 300 } }}>
              <InputLabel id="expense-budget-select-label">Allocated Budget / Period</InputLabel>
              <Select
                labelId="expense-budget-select-label"
                id="expense-budget-select"
                value={
                  selectedBudgetId || activeBudget?.id || (availableBudgets.length > 0 ? availableBudgets[0].id : 'all')
                }
                label="Allocated Budget / Period"
                onChange={handleBudgetChange}
                sx={{ bgcolor: '#ffffff', borderRadius: 1.5 }}
              >
                {availableBudgets.map((b) => (
                  <MenuItem key={b.id} value={b.id}>
                    <Box display="flex" alignItems="center" justifyContent="space-between" width="100%" gap={1}>
                      <Typography variant="body2" fontWeight={b.isActive ? 700 : 500}>
                        {b.from_date} to {b.to_date}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={0.75}>
                        <Typography variant="caption" color="text.secondary">
                          ₹{b.amount.toLocaleString('en-IN')}
                        </Typography>
                        {b.isActive && (
                          <Chip
                            label="Active"
                            color="success"
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.65rem',
                              fontWeight: 700,
                            }}
                          />
                        )}
                      </Box>
                    </Box>
                  </MenuItem>
                ))}
                <MenuItem value="month">
                  <Typography variant="body2" color="primary.main" fontWeight={600}>
                    📅 Custom Calendar Month...
                  </Typography>
                </MenuItem>
                <MenuItem value="all">
                  <Typography variant="body2" color="text.primary" fontWeight={600}>
                    🌐 All Time (All Expenses)
                  </Typography>
                </MenuItem>
              </Select>
            </FormControl>

            {selectedBudgetId === 'month' && (
              <TextField
                type="month"
                label="Select Month"
                size="small"
                value={selectedMonth}
                onChange={handleMonthChange}
                sx={{ minWidth: { xs: '100%', sm: 180 }, bgcolor: '#ffffff' }}
                InputLabelProps={{ shrink: true }}
              />
            )}
          </Box>

          <Box display="flex" alignItems="center" gap={1}>
            <Chip
              label={`Total Records: ${totalRecords}`}
              color="primary"
              variant="outlined"
              size="small"
              sx={{ fontWeight: 600 }}
            />
          </Box>
        </Stack>

        <Typography variant="body2" color="text.secondary" my={1} sx={{ pl: 1, fontWeight: 700 }}>
          All expenses ({totalExpenseCount ?? 0})
        </Typography>

        <MaterialReactTable table={table} />

        <Typography variant="body2" color="text.secondary" mt={3} mb={1} sx={{ pl: 1, fontWeight: 700 }}>
          Pending credit card dues ({creditCardTotalRecords})
        </Typography>

        <MaterialReactTable table={creditCardTable} />

        <Typography variant="body2" color="text.secondary" mt={3} mb={1} sx={{ pl: 1, fontWeight: 700 }}>
          Expenses via Cards &amp; Bank Accounts ({accountTotalRecords})
        </Typography>

        <MaterialReactTable table={accountTable} />

        {/* Create / Edit Single Expense Dialog */}
        {modelOpen && (
          <CreateExpenseDialog
            open={modalOpen}
            onClose={handleCloseModal}
            isEdit={isEdit}
            editingExpense={editingExpense}
            formData={formData}
            errors={errors}
            categories={categories}
            paymentAccounts={paymentAccounts}
            availableBudgets={availableBudgets}
            budgetsLoaded={budgetsLoaded}
            billFile={billFile}
            setBillFile={setBillFile}
            setIsBillReady={setIsBillReady}
            setCaptchaId={setCaptchaId}
            handleChange={handleChange}
            handleKeyDownNumber={handleKeyDownNumber}
            onSubmit={requestCreateConfirmation}
          />
        )}

        {/* Bulk Expense Creation Dialog */}
        <BulkExpenseDialog
          open={bulkModalOpen}
          onClose={handleCloseBulkModal}
          bulkFile={bulkFile}
          isBulkFileReady={isBulkFileReady}
          setIsBulkFileReady={setIsBulkFileReady}
          isPreviewLoading={isPreviewLoading}
          bulkParsedRows={bulkParsedRows}
          bulkValidationErrors={bulkValidationErrors}
          bulkParseError={bulkParseError}
          bulkCaptcha={bulkCaptcha}
          setBulkCaptchaId={setBulkCaptchaId}
          bulkErrors={bulkErrors}
          handleBulkFileChange={handleBulkFileChange}
          handleClearBulkFile={handleClearBulkFile}
          handleBulkCaptchaChange={handleBulkCaptchaChange}
          handleDownloadBulkTemplate={handleDownloadBulkTemplate}
          onSubmit={requestBulkCreateConfirmation}
        />

        {/* View Single Expense Details Dialog */}
        <ViewExpenseDialog
          open={viewDialog.open}
          expense={viewDialog.expense}
          loading={viewDialog.loading}
          onClose={viewDialog.handleClose}
        />

        {/* Confirmation Dialog */}
        <ConfirmationDialog
          open={confirmDialog.open}
          isLoading={confirmDialog.loading}
          heading={confirmDialog.heading}
          text={confirmDialog.text}
          onSuccess={executeConfirmedAction}
          onCancel={() => setConfirmDialog((prev) => ({ ...prev, open: false }))}
        />
      </Paper>
    </LocalizationProvider>
  );
};

export default React.memo(ExpenseManager);
