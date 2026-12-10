import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  TextField,
  MenuItem,
  Button,
  CircularProgress,
} from "@mui/material";
import BlockIcon from "@mui/icons-material/Block";
import CloseIcon from "@mui/icons-material/Close";
import useAppCss from "../../hooks/css/useAppCss";

const DURATION_OPTIONS = [
  { label: "15 Minutes", value: "15" },
  { label: "30 Minutes", value: "30" },
  { label: "1 Hour (60 mins)", value: "60" },
  { label: "6 Hours (360 mins)", value: "360" },
  { label: "24 Hours (1440 mins)", value: "1440" },
  { label: "7 Days (10080 mins)", value: "10080" },
];

const TempLoginBlockDialog = ({
  open,
  targetUser,
  durationMinutes,
  onDurationChange,
  reason,
  onReasonChange,
  submitting,
  onClose,
  onSubmit,
}) => {
  const { GlobalDialogTitle, GlobalDialogDividerCss } = useAppCss();

  if (!open) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={GlobalDialogTitle}>
        <BlockIcon />
        <Typography variant="h6" fontWeight={700} color="inherit">
          Temporary Login Block
        </Typography>
      </DialogTitle>

      <Box component="form" onSubmit={onSubmit}>
        <DialogContent sx={GlobalDialogDividerCss}>
          <Box display="flex" flexDirection="column" gap={2}>
            <Typography variant="body2" color="text.secondary">
              Temporarily restrict login access for{" "}
              <strong>{targetUser?.userName}</strong> ({targetUser?.userEmail}).
            </Typography>

            <TextField
              select
              label="Block Duration *"
              value={durationMinutes}
              onChange={(e) => onDurationChange(e.target.value)}
              fullWidth
              required
            >
              {DURATION_OPTIONS.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Or Custom Minutes (1 - 10080)"
              type="number"
              value={durationMinutes}
              onChange={(e) => onDurationChange(e.target.value)}
              fullWidth
              inputProps={{ min: 1, max: 10080 }}
            />

            <TextField
              label="Reason (Optional)"
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              fullWidth
              multiline
              rows={2}
              inputProps={{ maxLength: 200 }}
              placeholder="e.g., Suspicious login activity detected"
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 1.5, gap: 1 }}>
          <Button
            type="button"
            variant="outlined"
            color="error"
            size="small"
            startIcon={<CloseIcon />}
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="warning"
            size="small"
            disabled={submitting}
            startIcon={
              submitting ? <CircularProgress size={16} color="inherit" /> : <BlockIcon />
            }
          >
            {submitting ? "Blocking..." : "Block Login"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default TempLoginBlockDialog;
