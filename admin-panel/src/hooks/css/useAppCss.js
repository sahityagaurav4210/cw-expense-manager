import { useTheme } from '@mui/material';
import { useMemo } from 'react';

function useAppCss() {
  const theme = useTheme();

  const GlobalTableCss = useMemo(
    () => ({
      mrtTheme: {
        baseBackgroundColor: 'rgba(0, 0, 0, 0)',
      },
      muiTablePaperProps: {
        elevation: 0,
        sx: {
          borderRadius: '8px',
          overflow: 'hidden',
          border: `1px solid ${theme.palette.secondary.A100}`,
          backgroundColor: 'transparent',
        },
      },
      muiTableProps: {
        sx: {
          backgroundColor: 'transparent',
        },
      },
      muiTopToolbarProps: {
        sx: {
          backgroundColor: 'transparent',
        },
      },
      muiBottomToolbarProps: {
        sx: {
          backgroundColor: 'transparent',
        },
      },
      muiTableHeadRowProps: {
        sx: {
          backgroundColor: 'transparent',
        },
      },
      muiTableBodyRowProps: {
        sx: {
          backgroundColor: 'transparent',
        },
      },
      muiTableContainerProps: {
        sx: { minHeight: '150px', backgroundColor: 'transparent' },
      },
      muiTableHeadCellProps: {
        sx: {
          fontWeight: 'bold',
          color: theme.palette.primary.main,
          whiteSpace: 'normal',
          wordBreak: 'break-word',
          textAlign: 'center',
          backgroundColor: 'transparent',
          borderRight: `1px solid ${theme.palette.secondary.A100}`,
          borderBottom: `1px solid ${theme.palette.secondary.A100}`,
          borderTop: `1px solid ${theme.palette.secondary.A100}`,
        },
      },
      muiTableBodyCellProps: {
        sx: { color: 'gray', fontWeight: 700, backgroundColor: 'transparent' },
      },
      muiPaginationProps: {
        rowsPerPageOptions: [10, 20, 30, 40, 50, 100],
      },
      enableStickyHeader: true,
    }),
    [theme],
  );

  const GlobalPaperCss = useMemo(
    () => ({
      padding: { xs: '1.5rem', md: '2.5rem' },
      borderRadius: '16px',
      width: '100%',
      border: `1px solid ${theme.palette.secondary.A100}`,
    }),
    [theme],
  );

  const GlobalDialogTitle = useMemo(
    () => ({
      display: 'flex',
      alignItems: 'center',
      gap: 1,
      fontWeight: 700,
      bgcolor: 'primary.main',
      color: 'white',
      py: 2,
    }),
    [],
  );

  const GlobalDialogDividerCss = useMemo(
    () => ({
      py: 2,
      borderTop: `1px solid ${theme.palette.divider}`,
      borderBottom: `1px solid ${theme.palette.divider}`,
    }),
    [theme],
  );

  const RequiredFieldCss = useMemo(
    () => ({
      '& .MuiInputLabel-asterisk': {
        color: 'red',
      },
    }),
    [],
  );

  const GlobalChipCss = useMemo(
    () => ({
      borderRadius: '8px',
      backgroundColor: 'white',
      border: `1px solid ${theme.palette.success.main}`,
      color: theme.palette.success.main,
    }),
    [theme],
  );

  return {
    GlobalTableCss,
    GlobalPaperCss,
    GlobalDialogTitle,
    GlobalDialogDividerCss,
    RequiredFieldCss,
    GlobalChipCss,
  };
}

export default useAppCss;
