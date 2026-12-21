import React from 'react';
import PropTypes from 'prop-types';
import { Card, CardActionArea, CardContent, Box, Typography, Chip } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const SettingsCard = ({ title, description, icon: IconComponent, badge, onClick }) => {
  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        borderColor: 'primary.main',
        borderWidth: 1.5,
        borderRadius: 3,
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          boxShadow: '0 6px 20px rgba(0, 0, 128, 0.14)',
          transform: 'translateY(-2px)',
        },
      }}
    >
      <CardActionArea onClick={onClick} sx={{ height: '100%', p: 1 }}>
        <CardContent>
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={1.5}>
            <Box display="flex" alignItems="center" gap={1.5}>
              <Box
                sx={{
                  p: 1.2,
                  borderRadius: 2,
                  bgcolor: 'rgba(0, 0, 128, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IconComponent color="primary" fontSize="large" />
              </Box>
              <Typography variant="h6" fontWeight={700} color="primary.main">
                {title}
              </Typography>
            </Box>
            <ChevronRightIcon color="primary" />
          </Box>
          <Typography
            variant="body2"
            color="text.secondary"
            mb={2}
            sx={{
              minHeight: 40,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {description}
          </Typography>
          <Chip label={badge} color="primary" size="small" variant="outlined" />
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

SettingsCard.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired,
  badge: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
};

export default React.memo(SettingsCard);
