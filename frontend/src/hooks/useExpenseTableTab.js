import { useMaterialReactTable } from 'material-react-table';

export const useExpenseTableTab = ({
  columns,
  data,
  rowCount,
  loading,
  pagination,
  setPagination,
  sorting,
  setSorting,
  columnFilters,
  setColumnFilters,
  searchText,
  setSearchText,
  globalTableCss,
}) => {
  return useMaterialReactTable({
    columns,
    data,
    rowCount,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    enableColumnActions: true,
    enableColumnFilters: true,
    enablePagination: true,
    enableSorting: true,
    muiTablePaperProps: { elevation: 2, sx: { borderRadius: 3 } },
    ...globalTableCss,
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
};
