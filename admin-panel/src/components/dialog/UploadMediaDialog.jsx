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
  useTheme,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CloseIcon from "@mui/icons-material/Close";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import CaptchaComponent from "../core/CaptchaComponent";
import Notes from "../core/Notes";
import useAppCss from "../../hooks/css/useAppCss";

const UploadMediaDialog = ({
  open,
  formData,
  file,
  errors = {},
  submitting,
  setCaptchaId,
  onClose,
  onChange,
  onFileChange,
  onSubmit,
}) => {
  const theme = useTheme();
  const { GlobalDialogTitle, GlobalDialogDividerCss, RequiredFieldCss } = useAppCss();

  if (!open) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={GlobalDialogTitle}>
        <CloudUploadIcon />
        <Typography variant="h6" fontWeight={700} color="inherit">
          Upload Document / Image
        </Typography>
      </DialogTitle>

      <Box component="form" onSubmit={onSubmit} noValidate>
        <DialogContent sx={GlobalDialogDividerCss}>
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              label="Title"
              required
              value={formData.title}
              onChange={onChange("title")}
              error={Boolean(errors.title)}
              helperText={errors.title}
              fullWidth
              inputProps={{ maxLength: 120 }}
              sx={RequiredFieldCss}
            />

            <TextField
              select
              label="Visibility"
              required
              value={formData.visibility}
              onChange={onChange("visibility")}
              fullWidth
              sx={RequiredFieldCss}
            >
              <MenuItem value="PRIVATE">Private (Admin Only)</MenuItem>
              <MenuItem value="PUBLIC">Public</MenuItem>
            </TextField>

            <TextField
              label="Description (Optional)"
              value={formData.description}
              onChange={onChange("description")}
              fullWidth
              multiline
              rows={2}
              inputProps={{ maxLength: 250 }}
            />

            <Box>
              <Button
                component="label"
                variant="outlined"
                color={errors.file ? "error" : "primary"}
                startIcon={<AttachFileIcon />}
                fullWidth
                sx={{ textTransform: "none", fontWeight: 600, py: 1.25 }}
              >
                {file ? `${file.name} (${(file.size / 1024).toFixed(1)} KB)` : "Choose File (.pdf, .docx, .jpg, .jpeg, .png) *"}
                <input
                  type="file"
                  hidden
                  accept=".pdf,.docx,.jpg,.jpeg,.png,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
                  onChange={onFileChange}
                />
              </Button>
              {errors.file && (
                <Typography variant="caption" color="error" sx={{ mt: 0.5, display: "block" }}>
                  {errors.file}
                </Typography>
              )}
            </Box>

            <CaptchaComponent
              value={formData.captchaText}
              onChange={onChange("captchaText")}
              onCaptchaIdChange={setCaptchaId}
              error={Boolean(errors.captchaText)}
              helperText={errors.captchaText}
              name="captchaText"
            />

            <Notes
              note="Allowed Documents: .pdf, .docx | Allowed Images: .jpg, .jpeg, .png (Max 5MB)."
              noteColor={theme.palette.secondary.main}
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
            color="primary"
            size="small"
            disabled={submitting}
            startIcon={
              submitting ? <CircularProgress size={16} color="inherit" /> : <CloudUploadIcon />
            }
          >
            {submitting ? "Uploading..." : "Upload"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default UploadMediaDialog;
