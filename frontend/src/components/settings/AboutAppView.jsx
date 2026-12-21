import React from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Button, Divider, Chip, Stack, Paper } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PagePaper from '../core/PagePaper';
import useAppCss from '../../hooks/css/useAppCss';

const AboutAppView = ({ onBack }) => {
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
            <InfoOutlinedIcon color="primary" sx={{ fontSize: 32 }} />
            <Box>
              <Typography variant="h5" fontWeight={700} color="primary.main">
                About CW Expense Tracker
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Personal &amp; business expense, budget, and debt management
              </Typography>
            </Box>
          </Box>
          <Chip label="Version 1.0.0" color="primary" size="small" variant="outlined" />
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Stack spacing={2}>
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} color="primary.main" mb={0.5}>
              Overview
            </Typography>
            <Typography variant="body2" color="text.secondary">
              CW Expense Tracker helps you record daily expenses, manage monthly budgets, track money lent or borrowed,
              and stay on top of your financial goals with clear reports and reminders.
            </Typography>
          </Paper>

          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} color="primary.main" mb={0.5}>
              Developer &amp; Support
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Developed by Gaurav Sahitya. For support or feedback, reach out at works.sahitya@gmail.com.
            </Typography>
          </Paper>

          <Typography variant="caption" color="text.secondary">
            © 2026 Gaurav Sahitya. All rights reserved.
          </Typography>
        </Stack>
      </PagePaper>
    </Box>
  );
};

AboutAppView.propTypes = {
  onBack: PropTypes.func.isRequired,
};

export default React.memo(AboutAppView);
