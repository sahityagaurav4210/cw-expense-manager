import React from 'react';
import { Box, Typography, Button, Paper, Grid, Divider, TextField, InputAdornment, IconButton } from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import UserProfile from '../Profile/UserProfile';
import ContactsManager from './Contacts/ContactsManager';
import TwoFactorSettings from './TwoFactorSettings';
import CategoryManager from '../Category/CategoryManager';
import PaymentOptionsManager from '../PaymentOptions/PaymentOptionsManager';
import SettingsCard from '../../components/settings/SettingsCard';
import TemplatesSettingsView from '../../components/settings/TemplatesSettingsView';
import MastersSettingsView from '../../components/settings/MastersSettingsView';
import AppSettingsView from '../../components/settings/AppSettingsView';
import AboutAppView from '../../components/settings/AboutAppView';
import { useSettingsView } from '../../hooks/useSettingsView';
import useAppCss from '../../hooks/css/useAppCss';

const SettingsView = () => {
  const { GlobalPaperCss } = useAppCss();
  const { activeView, setActiveView, searchQuery, setSearchQuery, downloadingId, handleDownloadTemplate, filteredCards } =
    useSettingsView();

  if (activeView === 'profile') {
    return (
      <Box display="flex" flexDirection="column" gap={2}>
        <Box>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<ArrowBackIcon />}
            onClick={() => setActiveView(null)}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            Back to Settings
          </Button>
        </Box>
        <UserProfile />
      </Box>
    );
  }

  if (activeView === 'contacts') {
    return (
      <Box display="flex" flexDirection="column" gap={2}>
        <Box>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<ArrowBackIcon />}
            onClick={() => setActiveView(null)}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            Back to Settings
          </Button>
        </Box>
        <ContactsManager />
      </Box>
    );
  }

  if (activeView === 'templates') {
    return (
      <TemplatesSettingsView
        onBack={() => setActiveView(null)}
        downloadingId={downloadingId}
        onDownload={handleDownloadTemplate}
      />
    );
  }

  if (activeView === '2fa') {
    return (
      <Box display="flex" flexDirection="column" gap={2}>
        <TwoFactorSettings onBack={() => setActiveView(null)} />
      </Box>
    );
  }

  if (activeView === 'masters') {
    return (
      <MastersSettingsView onBack={() => setActiveView(null)} onSelectMaster={(masterKey) => setActiveView(masterKey)} />
    );
  }

  if (activeView === 'master-categories') {
    return (
      <Box display="flex" flexDirection="column" gap={2}>
        <Box>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<ArrowBackIcon />}
            onClick={() => setActiveView('masters')}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            Back to Masters
          </Button>
        </Box>
        <CategoryManager />
      </Box>
    );
  }

  if (activeView === 'master-payment-options') {
    return (
      <Box display="flex" flexDirection="column" gap={2}>
        <Box>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<ArrowBackIcon />}
            onClick={() => setActiveView('masters')}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            Back to Masters
          </Button>
        </Box>
        <PaymentOptionsManager />
      </Box>
    );
  }

  if (activeView === 'app-settings') {
    return <AppSettingsView onBack={() => setActiveView(null)} />;
  }

  if (activeView === 'about') {
    return <AboutAppView onBack={() => setActiveView(null)} />;
  }

  return (
    <Paper variant="elevation" elevation={3} sx={GlobalPaperCss}>
      <Box
        display="flex"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        flexDirection={{ xs: 'column', sm: 'row' }}
        gap={2}
        mb={3}
      >
        <Box display="flex" alignItems="center" gap={1.2}>
          <SettingsIcon color="primary" sx={{ fontSize: 34 }} />
          <Box>
            <Typography variant="h5" fontWeight={700} color="primary.main">
              Settings
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage your preferences, security, profile, and system templates
            </Typography>
          </Box>
        </Box>

        <TextField
          size="small"
          placeholder="Search settings (e.g., 2FA, profile, app)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{
            width: { xs: '100%', sm: 320 },
            '& .MuiOutlinedInput-root': {
              borderRadius: 2.5,
              bgcolor: '#f8fafc',
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: searchQuery ? (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setSearchQuery('')} aria-label="Clear search">
                  <CloseIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : null,
          }}
        />
      </Box>

      <Divider sx={{ mb: 3 }} />

      {filteredCards.length === 0 ? (
        <Box py={6} display="flex" flexDirection="column" alignItems="center" justifyContent="center" textAlign="center">
          <SearchOffIcon sx={{ fontSize: 56, color: 'text.disabled', mb: 1.5 }} />
          <Typography variant="h6" fontWeight={700} color="text.secondary">
            No matching settings found
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            We couldn&apos;t find any setting matching &quot;{searchQuery}&quot;
          </Typography>
          <Button
            variant="outlined"
            size="small"
            onClick={() => setSearchQuery('')}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Clear Search
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredCards.map((card) => (
            <Grid item xs={12} sm={6} md={6} key={card.id}>
              <SettingsCard
                title={card.title}
                description={card.description}
                icon={card.icon}
                badge={card.badge}
                onClick={card.onClick}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Paper>
  );
};

export default React.memo(SettingsView);
