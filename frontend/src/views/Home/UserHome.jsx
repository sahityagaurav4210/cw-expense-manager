import React from 'react';
import { Typography } from '@mui/material';
import PagePaper from '../../components/core/PagePaper';

const UserHome = () => {
  return (
    <PagePaper
      variant="elevation"
      elevation={3}
      sx={{
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        p: 2,
        minHeight: '600px',
        height: '100%',
      }}
      watermarkSize={500}
    >
      <Typography variant="h4" fontWeight={800} color="primary.main" sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
        Welcome to Expense Tracker
      </Typography>

      <Typography variant="caption" fontWeight={800} color="secondary.main" sx={{ fontStyle: 'italic' }}>
        track your every single penny
      </Typography>

      <Typography variant="body1" color="text.secondary" maxWidth={500}>
        Track your expenses, manage monthly budgets, monitor payment accounts, and review financial analytics from one
        centralized portal.
      </Typography>
    </PagePaper>
  );
};

export default React.memo(UserHome);
