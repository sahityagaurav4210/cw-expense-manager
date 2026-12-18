import React from 'react';
import PropTypes from 'prop-types';
import { MaterialReactTable } from 'material-react-table';
import { useExpenseTableTab } from '../../../hooks/useExpenseTableTab';

const AccountExpensesTab = (props) => {
  const table = useExpenseTableTab(props);
  return <MaterialReactTable table={table} />;
};

AccountExpensesTab.propTypes = {
  columns: PropTypes.array.isRequired,
  data: PropTypes.array.isRequired,
  rowCount: PropTypes.number.isRequired,
  loading: PropTypes.bool.isRequired,
  pagination: PropTypes.object.isRequired,
  setPagination: PropTypes.func.isRequired,
  sorting: PropTypes.array.isRequired,
  setSorting: PropTypes.func.isRequired,
  columnFilters: PropTypes.array.isRequired,
  setColumnFilters: PropTypes.func.isRequired,
  searchText: PropTypes.string,
  setSearchText: PropTypes.func.isRequired,
  globalTableCss: PropTypes.object,
};

export default React.memo(AccountExpensesTab);
