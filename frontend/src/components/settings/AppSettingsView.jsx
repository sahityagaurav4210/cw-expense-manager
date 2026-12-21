import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Button, Divider, FormControlLabel, Switch, TextField, MenuItem, Stack } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import TuneIcon from '@mui/icons-material/Tune';
import SaveIcon from '@mui/icons-material/Save';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import PagePaper from '../core/PagePaper';
import useAppCss from '../../hooks/css/useAppCss';
import { useAppSettings } from '../../hooks/useAppSettings';

const AppSettingsView = ({ onBack }) => {
  const { GlobalPaperCss } = useAppCss();
  const { settings, handleToggle, handleChange, handleSave, handleReset } = useAppSettings();

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      <Box>
        <Button
          variant="outlined"
          color="primary"
          startIcon={<ArrowBackIcon />}
          onClick={onBack}
          sx={{ textTransform: 'none', fontWeight: 700 }}
        >
          Back to Settings
        </Button>
      </Box>

      <PagePaper variant="elevation" elevation={3} sx={GlobalPaperCss}>
        <Box display="flex" alignItems="center" gap={1.2} mb={2}>
          <TuneIcon color="primary" sx={{ fontSize: 32 }} />
          <Box>
            <Typography variant="h5" fontWeight={700} color="primary.main">
              App Settings
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Customize display preferences, date format, and notification controls
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Stack spacing={2.5} maxWidth={520}>
          <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
            Expense related settings
          </Typography>

          <TextField
            select
            label="Currency Symbol"
            size="small"
            fullWidth
            value={settings.currencySymbol}
            onChange={handleChange('currencySymbol')}
          >
            <MenuItem value="₹">INR (₹)</MenuItem>
            <MenuItem value="$">USD ($)</MenuItem>
            <MenuItem value="€">EUR (€)</MenuItem>
          </TextField>

          <TextField
            select
            label="Preferred Date Format"
            size="small"
            fullWidth
            value={settings.dateFormat}
            onChange={handleChange('dateFormat')}
          >
            <MenuItem value="YYYY-MM-DD">YYYY-MM-DD (2026-12-21)</MenuItem>
            <MenuItem value="DD/MM/YYYY">DD/MM/YYYY (21/12/2026)</MenuItem>
            <MenuItem value="DD MMM YYYY">DD MMM YYYY (21 Dec 2026)</MenuItem>
          </TextField>

          <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
            Data table related settings
          </Typography>

          <TextField
            select
            label="Default Table Density"
            size="small"
            fullWidth
            value={settings.tableDensity || 'comfortable'}
            onChange={handleChange('tableDensity')}
          >
            <MenuItem value="compact">Compact (High density)</MenuItem>
            <MenuItem value="comfortable">Comfortable (Default)</MenuItem>
            <MenuItem value="spacious">Spacious (Low density)</MenuItem>
          </TextField>

          <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
            Email alerts related settings
          </Typography>

          <FormControlLabel
            control={
              <Switch
                checked={Boolean(settings.debtEmailAlerts)}
                onChange={() => handleToggle('debtEmailAlerts')}
                color="primary"
              />
            }
            label="Turn on email alerts regarding debts"
          />

          <FormControlLabel
            control={
              <Switch
                checked={Boolean(settings.loginEmailAlerts)}
                onChange={() => handleToggle('loginEmailAlerts')}
                color="primary"
              />
            }
            label="Turn on email alerts regarding new sign-ins"
          />

          <Box display="flex" gap={1.5} pt={1}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<SaveIcon />}
              onClick={handleSave}
              sx={{ textTransform: 'none', fontWeight: 700 }}
            >
              Save Preferences
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<RestartAltIcon />}
              onClick={handleReset}
              sx={{ textTransform: 'none', fontWeight: 700 }}
            >
              Reset Defaults
            </Button>
          </Box>
        </Stack>
      </PagePaper>
    </Box>
  );
};

AppSettingsView.propTypes = {
  onBack: PropTypes.func.isRequired,
};

export default React.memo(AppSettingsView);
