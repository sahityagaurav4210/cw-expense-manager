import React from 'react';
import { Box, Paper, Typography } from '@mui/material';
import useAppCss from '../../hooks/css/useAppCss';

const UserHome = () => {
  const { GlobalPaperCss } = useAppCss();

  return (
    <Box display="flex" alignItems="center" justifyContent="center" flexGrow={1} minHeight="70vh">
      <Paper
        variant="elevation"
        elevation={3}
        sx={{
          ...GlobalPaperCss,
          maxWidth: 680,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2.5,
        }}
      >
        <Box
          component="img"
          src="/logo.png"
          alt="Expense Manager Logo"
          sx={{
            height: 110,
            width: 'auto',
            objectFit: 'contain',
          }}
        />

        <Typography variant="h4" fontWeight={800} color="primary.main" sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
          Welcome to Expense Tracker
        </Typography>

        <Typography variant="caption" fontWeight={800} color="secondary.main">
          track your every single penny
        </Typography>

        <Typography variant="body1" color="text.secondary" maxWidth={500}>
          Track your expenses, manage monthly budgets, monitor payment accounts, and review financial analytics from one
          centralized portal.
        </Typography>
      </Paper>
    </Box>
  );
};

export default React.memo(UserHome);
