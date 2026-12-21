import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Button, Grid, Chip, Divider } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StorageIcon from '@mui/icons-material/Storage';
import CategoryIcon from '@mui/icons-material/Category';
import PaymentsIcon from '@mui/icons-material/Payments';
import PagePaper from '../core/PagePaper';
import useAppCss from '../../hooks/css/useAppCss';
import SettingsCard from './SettingsCard';

const MastersSettingsView = ({ onBack, onSelectMaster }) => {
  const { GlobalPaperCss } = useAppCss();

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
        <Box display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} mb={2}>
          <Box display="flex" alignItems="center" gap={1.2}>
            <StorageIcon color="primary" sx={{ fontSize: 32 }} />
            <Box>
              <Typography variant="h5" fontWeight={700} color="primary.main">
                Masters Management
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Configure and control system master data
              </Typography>
            </Box>
          </Box>
          <Chip label="2 Masters Available" color="primary" size="small" variant="outlined" />
        </Box>

        <Divider sx={{ mb: 2.5 }} />

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={6}>
            <SettingsCard
              title="Category Master"
              description="Manage expense categories, active statuses, and records."
              icon={CategoryIcon}
              badge="Manage Categories"
              onClick={() => onSelectMaster('master-categories')}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={6}>
            <SettingsCard
              title="Payment Options"
              description="Manage payment methods, status controls, and options."
              icon={PaymentsIcon}
              badge="Manage Payment Options"
              onClick={() => onSelectMaster('master-payment-options')}
            />
          </Grid>
        </Grid>
      </PagePaper>
    </Box>
  );
};

MastersSettingsView.propTypes = {
  onBack: PropTypes.func.isRequired,
  onSelectMaster: PropTypes.func.isRequired,
};

export default React.memo(MastersSettingsView);
