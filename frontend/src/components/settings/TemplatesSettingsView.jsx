import React from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Typography,
  Button,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
  CircularProgress,
  IconButton,
} from '@mui/material';
import DescriptionIcon from '@mui/icons-material/Description';
import DownloadIcon from '@mui/icons-material/Download';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { AVAILABLE_TEMPLATES } from '../../hooks/useSettingsView';
import useAppCss from '../../hooks/css/useAppCss';
import useMobile from '../../hooks/core/useMobile';

const TemplatesSettingsView = ({ onBack, downloadingId, onDownload }) => {
  const { GlobalPaperCss } = useAppCss();
  const { isMobile } = useMobile();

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

      <Paper variant="elevation" elevation={3} sx={GlobalPaperCss}>
        <Box display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} mb={2}>
          <Box display="flex" alignItems="center" gap={1.2}>
            <DescriptionIcon color="primary" sx={{ fontSize: 32 }} />
            <Box>
              <Typography variant="h5" fontWeight={700} color="primary.main">
                Available Templates
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Download official templates for bulk data uploads
              </Typography>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ mb: 2.5 }} />

        <List disablePadding>
          {AVAILABLE_TEMPLATES.map((tpl, index) => (
            <ListItem
              key={tpl.id}
              sx={{
                p: 2.5,
                borderRadius: 2,
                bgcolor: '#f8fafc',
                border: '1px solid',
                borderColor: 'primary.main',
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'flex-start', sm: 'center' },
                justifyContent: 'space-between',
                gap: 2,
                flexWrap: 'wrap',
              }}
            >
              <Box display="flex" alignItems="flex-start" gap={1} flexWrap="wrap">
                <ListItemText
                  primary={
                    <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                      <Typography variant="subtitle1" fontWeight={700} color="text.primary">
                        {index + 1}. {tpl.name}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ mt: 0.5, textAlign: 'justify', textIndent: '10px' }}
                    >
                      {tpl.description}
                    </Typography>
                  }
                />
              </Box>

              {isMobile ? (
                <Box
                  component="div"
                  sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', width: '100%' }}
                >
                  <IconButton disabled={downloadingId === tpl.id} onClick={() => onDownload(tpl)}>
                    {downloadingId === tpl.id ? (
                      <CircularProgress size={16} color="secondary" />
                    ) : (
                      <DownloadIcon sx={{ fontSize: 30 }} color="primary" />
                    )}
                  </IconButton>
                </Box>
              ) : (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={downloadingId === tpl.id ? <CircularProgress size={16} color="inherit" /> : <DownloadIcon />}
                  disabled={downloadingId === tpl.id}
                  onClick={() => onDownload(tpl)}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    alignSelf: { xs: 'stretch', sm: 'center' },
                  }}
                >
                  {downloadingId === tpl.id ? 'Downloading...' : 'Download Template'}
                </Button>
              )}
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
};

TemplatesSettingsView.propTypes = {
  onBack: PropTypes.func.isRequired,
  downloadingId: PropTypes.string,
  onDownload: PropTypes.func.isRequired,
};

export default React.memo(TemplatesSettingsView);
