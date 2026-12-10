import React from 'react';
import { Box, Paper, Typography, Button } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import { useNavigate } from 'react-router-dom';
import useAppCss from '../../hooks/css/useAppCss';

const AdminHome = () => {
  const navigate = useNavigate();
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
          Welcome to Expense Manager Admin Panel
        </Typography>

        <Typography variant="body1" color="text.secondary" maxWidth={500}>
          Manage registered users, monitor account status, and oversee system administration from one centralized portal.
        </Typography>

        <Button
          variant="contained"
          color="primary"
          startIcon={<PeopleIcon />}
          onClick={() => navigate('/users')}
          sx={{ mt: 1, textTransform: 'none', fontWeight: 700 }}
        >
          Go to User Management
        </Button>
      </Paper>
    </Box>
  );
};

export default React.memo(AdminHome);
