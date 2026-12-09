import React from 'react';
import { Chip } from '@mui/material';
import useAppCss from '../../hooks/useAppCss';

function NotApplicableChip() {
  const { GlobalChipCss } = useAppCss();

  return (
    <Chip
      label="Not available"
      size="small"
      sx={(theme) => ({
        ...GlobalChipCss,
        border: `1px solid ${theme.palette.error.main}`,
        color: theme.palette.error.main,
      })}
      color="error"
    />
  );
}

export default React.memo(NotApplicableChip);
