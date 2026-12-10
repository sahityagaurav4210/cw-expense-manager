import React from "react";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import BeenhereIcon from "@mui/icons-material/Beenhere";
import CancelIcon from "@mui/icons-material/Cancel";

const ConfirmationDialog = ({
  open,
  isLoading,
  text,
  heading = "Confirmation",
  onSuccess,
  onCancel,
  okBtnTxt = "Yes, Confirm",
  cancelBtnTxt = "Cancel",
  maxWidth = "xs",
}) => {
  if (!open) return null;

  return (
    <Dialog open={open} disableEscapeKeyDown onClose={() => {}} maxWidth={maxWidth} fullWidth>
      <DialogTitle sx={{ fontWeight: 700, color: "primary.main", pb: 1 }}>
        {heading}
      </DialogTitle>
      <DialogContent dividers>
        <Typography variant="body2" color="text.primary">
          {text}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ p: 1.5, gap: 1 }}>
        {onCancel && (
          <Button
            variant="outlined"
            color="error"
            size="small"
            startIcon={<CancelIcon />}
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelBtnTxt}
          </Button>
        )}
        <Button
          variant="contained"
          color="primary"
          size="small"
          startIcon={
            isLoading ? <CircularProgress size={16} color="inherit" /> : <BeenhereIcon />
          }
          onClick={onSuccess}
          disabled={isLoading}
        >
          {isLoading ? "Processing..." : okBtnTxt}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmationDialog;
