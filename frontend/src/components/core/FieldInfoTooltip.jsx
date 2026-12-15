import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Tooltip, IconButton, ClickAwayListener } from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

/**
 * Reusable info icon with a Tooltip that opens on both hover and click.
 */
const FieldInfoTooltip = ({ title, placement = 'top' }) => {
  const [open, setOpen] = useState(false);

  return (
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <Tooltip
        title={title}
        arrow
        placement={placement}
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
        disableFocusListener
      >
        <IconButton
          size="small"
          edge="end"
          aria-label="field info"
          onClick={(e) => {
            e.stopPropagation();
            setOpen((prev) => !prev);
          }}
          sx={{ color: 'text.secondary', p: 0.5 }}
        >
          <InfoOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </ClickAwayListener>
  );
};

FieldInfoTooltip.propTypes = {
  title: PropTypes.node.isRequired,
  placement: PropTypes.string,
};

export default React.memo(FieldInfoTooltip);
