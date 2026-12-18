import React from 'react';
import { Box, Container, Typography, Divider, Button } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SecurityIcon from '@mui/icons-material/Security';
import PagePaper from '../core/PagePaper';

const LegalPrivacy = ({ onBack }) => {
  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {onBack && (
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={onBack}
          sx={{ mb: 2, textTransform: 'none' }}
          variant="outlined"
          size="small"
        >
          Back
        </Button>
      )}

      <PagePaper elevation={3} sx={{ p: 4, borderRadius: 3 }}>
        <Box display="flex" alignItems="center" gap={1.5} mb={2}>
          <SecurityIcon color="primary" sx={{ fontSize: 32 }} />
          <Typography variant="h4" component="h1" fontWeight={700} color="primary.main">
            Privacy Policy
          </Typography>
        </Box>

        <Typography variant="caption" color="text.secondary" display="block" mb={3}>
          Effective Date: October 2026 | CW Expense Tracker Application
        </Typography>

        <Divider sx={{ mb: 3 }} />

        <Box display="flex" flexDirection="column" gap={2.5}>
          <Typography variant="h6" fontWeight={600}>
            1. Information We Collect
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            CW Expense Tracker collects your basic account details (Name, Email Address, optional Mobile Number, Password,
            and Employment Type), profile photo uploads, and your financial records (categories, budgets, and expenses).
          </Typography>

          <Typography variant="h6" fontWeight={600}>
            2. How We Use Your Data
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Your information is used strictly to help you track expenses, view your dashboard summaries, and understand your
            income and spending. Your password and sensitive personal details are kept safe using strong security and privacy
            protections.
          </Typography>

          <Typography variant="h6" fontWeight={600}>
            3. Data Protection & Security
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            We use standard security measures to protect your account, prevent unauthorized access, and check uploaded files
            so that your personal and financial data stays private and safe.
          </Typography>

          <Typography variant="h6" fontWeight={600}>
            4. Cookies & Login Sessions
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            We use secure cookies to keep you signed in smoothly and to make sure only you can access your account.
          </Typography>

          <Typography variant="h6" fontWeight={600}>
            5. Contact Information
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            For privacy inquiries or account data requests, contact: works.sahitya@gmail.com.
          </Typography>
        </Box>
      </PagePaper>
    </Container>
  );
};

export default React.memo(LegalPrivacy);
