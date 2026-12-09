import React, { useState, useEffect, useCallback, useMemo } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Typography,
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Autocomplete,
  TextField,
  Chip,
  CircularProgress,
} from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import dayjs from 'dayjs';
import PaperComponent from '../core/PaperComponent';
import AppDialogTitle from '../core/AppDialogTitle';
import PDFViewer from '../core/PDFViewer';
import { useUI } from '../../context/UIContext';
import {
  getBankAccountsPreviewApi,
  downloadBankAccountsPdfApi,
} from '../../services/reports.service';

const generateMonthOptions = () => {
  const current = dayjs();
  const currentKey = current.format('YYYY-MM');
  const options = [];

  for (let i = 6; i >= -24; i--) {
    const d = current.add(i, 'month');
    const key = d.format('YYYY-MM');
    const isCurrent = key === currentKey;
    options.push({
      label: isCurrent ? `${d.format('MMMM YYYY')} (Current Month)` : d.format('MMMM YYYY'),
      value: key,
      isCurrent,
    });
  }
  return options;
};

const BankAccountsReportDialog = ({
  open,
  onClose,
  initialMonth = null,
  budgetOptions = null,
  initialBudgetId = null,
}) => {
  const { showAlert } = useUI();
  const defaultMonthOptions = useMemo(() => generateMonthOptions(), []);
  const hasBudgetOptions = Array.isArray(budgetOptions) && budgetOptions.length > 0;
  const monthOptions = hasBudgetOptions ? budgetOptions : defaultMonthOptions;

  const defaultOption = useMemo(() => {
    if (hasBudgetOptions) {
      if (initialBudgetId) {
        const match = monthOptions.find((o) => o.value === initialBudgetId);
        if (match) return match;
      }
      return monthOptions.find((o) => o.isCurrent) || monthOptions[0];
    }
    if (initialMonth) {
      const match = monthOptions.find((o) => o.value === initialMonth);
      if (match) return match;
    }
    return monthOptions.find((o) => o.isCurrent) || monthOptions[6];
  }, [monthOptions, initialMonth, initialBudgetId, hasBudgetOptions]);

  const [selectedOption, setSelectedOption] = useState(defaultOption);
  const [htmlReport, setHtmlReport] = useState('');
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (open) {
      const targetKey = hasBudgetOptions ? initialBudgetId : initialMonth;
      if (targetKey) {
        const match = monthOptions.find((o) => o.value === targetKey);
        if (match) {
          setSelectedOption(match);
          return;
        }
      }
      if (defaultOption) {
        setSelectedOption(defaultOption);
      }
    }
  }, [open, initialMonth, initialBudgetId, hasBudgetOptions, monthOptions, defaultOption]);

  const fetchPreview = useCallback(
    async (selectedKey) => {
      setLoading(true);
      try {
        const html = hasBudgetOptions
          ? await getBankAccountsPreviewApi(undefined, selectedKey)
          : await getBankAccountsPreviewApi(selectedKey);
        setHtmlReport(html);
      } catch (err) {
        showAlert(
          err.response?.data?.message ||
            err.message ||
            'Failed to load Bank Accounts & Cards Report preview.',
          'error',
        );
      } finally {
        setLoading(false);
      }
    },
    [showAlert, hasBudgetOptions],
  );

  useEffect(() => {
    if (open && selectedOption?.value) {
      fetchPreview(selectedOption.value);
    }
  }, [open, selectedOption, fetchPreview]);

  const handlePeriodChange = (event, newOption) => {
    if (newOption) {
      setSelectedOption(newOption);
    }
  };

  const handleDownloadPdf = async () => {
    if (!selectedOption?.value || downloading) return;
    setDownloading(true);
    try {
      const response = hasBudgetOptions
        ? await downloadBankAccountsPdfApi(undefined, selectedOption.value)
        : await downloadBankAccountsPdfApi(selectedOption.value);
      const blob = new Blob([response.data], {
        type: response.headers['content-type'] || 'application/pdf',
      });

      let filename = `CW-Bank-Accounts-Cards-Report-${selectedOption.value}.pdf`;
      const disposition = response.headers['content-disposition'];
      if (disposition && disposition.indexOf('filename=') !== -1) {
        const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(disposition);
        if (matches != null && matches[1]) {
          filename = matches[1].replace(/['"]/g, '');
        }
      }

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => window.URL.revokeObjectURL(downloadUrl), 1000);

      showAlert(`Downloaded "${filename}" successfully.`, 'success');
    } catch (err) {
      showAlert(
        err.response?.data?.message ||
          err.message ||
          'Failed to download Bank Accounts & Cards Report PDF.',
        'error',
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperComponent={PaperComponent}
    >
      <AppDialogTitle
        title="Bank Accounts & Cards Expenditure Report"
        onClose={onClose}
        Icon={<AccountBalanceIcon sx={{ color: 'white' }} />}
      />

      <DialogContent dividers sx={{ p: { xs: 1.5, sm: 2.5 } }}>
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          gap={2}
          p={1.5}
          mb={2}
          sx={{
            bgcolor: '#f8fafc',
            borderRadius: 2,
            border: '1px solid #e2e8f0',
          }}
        >
          <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap">
            <Box display="flex" alignItems="center" gap={0.75}>
              <CalendarMonthIcon color="primary" fontSize="small" />
              <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                Select Report Period:
              </Typography>
            </Box>

            <Autocomplete
              options={monthOptions}
              getOptionLabel={(option) => option.label || ''}
              isOptionEqualToValue={(option, val) => option.value === val?.value}
              value={selectedOption}
              onChange={handlePeriodChange}
              disableClearable
              size="small"
              sx={{ width: { xs: '100%', sm: 290 } }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Choose Period"
                  variant="outlined"
                  size="small"
                />
              )}
            />
          </Box>

          <Box display="flex" alignItems="center" gap={1}>
            <Chip
              label={selectedOption?.displayMonth || selectedOption?.label || 'Selected Period'}
              color={selectedOption?.isCurrent ? 'primary' : 'default'}
              variant={selectedOption?.isCurrent ? 'filled' : 'outlined'}
              size="small"
              sx={{ fontWeight: 600 }}
            />
          </Box>
        </Box>

        {loading ? (
          <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" py={10} gap={2}>
            <CircularProgress size={42} color="primary" />
            <Typography variant="body2" color="text.secondary" fontWeight={600}>
              Compiling Bank Accounts &amp; Cards Report...
            </Typography>
          </Box>
        ) : htmlReport ? (
          <PDFViewer
            pdfData={new Blob([htmlReport], { type: 'text/html' })}
            title={`CW Bank Accounts & Cards Report - ${selectedOption?.label || ''}`}
            filename={`CW-Bank-Accounts-Cards-Report-${selectedOption?.value || 'report'}.pdf`}
            height="620px"
            onDownload={handleDownloadPdf}
            downloading={downloading}
          />
        ) : (
          <Box py={6} textAlign="center">
            <Typography variant="body2" color="text.secondary">
              No report preview available.
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2, gap: 1.5, bgcolor: '#f8fafc' }}>
        <Button
          variant="outlined"
          color="secondary"
          onClick={onClose}
          disabled={downloading}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Close
        </Button>

        <Button
          variant="contained"
          color="primary"
          onClick={handleDownloadPdf}
          disabled={loading || downloading}
          startIcon={downloading ? <CircularProgress size={16} color="inherit" /> : <AccountBalanceIcon />}
          sx={{
            textTransform: 'none',
            fontWeight: 700,
            boxShadow: '0 4px 12px rgba(0, 0, 128, 0.2)',
          }}
        >
          {downloading ? 'Generating PDF...' : 'Download PDF Report'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

BankAccountsReportDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  initialMonth: PropTypes.string,
  budgetOptions: PropTypes.array,
  initialBudgetId: PropTypes.string,
};

export default BankAccountsReportDialog;
