import React from 'react';
import { Paper, Box } from '@mui/material';

/**
 * Reusable Paper wrapper for pages that renders a centered, non-interactive
 * watermark logo behind the page content.
 */
const PagePaper = ({ children, sx, watermarkSrc = '/logo.png', watermarkOpacity = 0.06, watermarkSize = 280, ...props }) => {
  return (
    <Paper
      sx={{
        position: 'relative',
        overflow: 'hidden',
        isolation: 'isolate',
        ...sx,
      }}
      {...props}
    >
      <Box
        component="img"
        src={watermarkSrc}
        alt=""
        aria-hidden="true"
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: watermarkSize,
          maxWidth: '60%',
          height: 'auto',
          opacity: watermarkOpacity,
          zIndex: -1,
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      />
      {children}
    </Paper>
  );
};

export default PagePaper;
