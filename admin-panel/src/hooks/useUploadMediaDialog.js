import { useState } from "react";
import { uploadMediaApi } from "../services/media.service";
import { useUI } from "../context/UIContext";

const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".jpg", ".jpeg", ".png"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export const useUploadMediaDialog = ({ onSuccess } = {}) => {
  const { showAlert } = useUI();

  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    visibility: "PRIVATE",
    captchaText: "",
  });
  const [file, setFile] = useState(null);
  const [captchaId, setCaptchaId] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleOpen = () => {
    setFormData({
      title: "",
      description: "",
      visibility: "PRIVATE",
      captchaText: "",
    });
    setFile(null);
    setCaptchaId("");
    setErrors({});
    setOpen(true);
  };

  const handleClose = () => {
    if (!submitting) {
      setOpen(false);
      setErrors({});
    }
  };

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0] || null;
    if (!selected) {
      setFile(null);
      return;
    }

    const fileName = selected.name.toLowerCase();
    const dotIdx = fileName.lastIndexOf(".");
    const ext = dotIdx !== -1 ? fileName.slice(dotIdx) : "";

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setErrors((prev) => ({
        ...prev,
        file: "Only .pdf, .docx documents and .jpg, .jpeg, .png images are allowed.",
      }));
      setFile(null);
      return;
    }

    if (selected.size > MAX_FILE_SIZE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        file: "File size must not exceed 5MB.",
      }));
      setFile(null);
      return;
    }

    setFile(selected);
    if (errors.file) setErrors((prev) => ({ ...prev, file: null }));
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const nextErrors = {};

    if (!formData.title || formData.title.trim().length < 2) {
      nextErrors.title = "Title must be at least 2 characters.";
    }
    if (!file) {
      nextErrors.file = "Please select a valid document (.pdf, .docx) or image (.jpg, .jpeg, .png).";
    }
    if (!formData.captchaText || !formData.captchaText.trim()) {
      nextErrors.captchaText = "CAPTCHA verification code is required.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showAlert("Please fix the validation errors before uploading.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("title", formData.title.trim());
      payload.append("description", formData.description.trim());
      payload.append("visibility", formData.visibility);
      payload.append("captchaText", formData.captchaText.trim());
      if (captchaId) payload.append("captchaId", captchaId);
      payload.append("file", file);

      const res = await uploadMediaApi(payload);
      if (res.status === "success") {
        showAlert(res.message || "Media uploaded successfully.", "success");
        setOpen(false);
        if (onSuccess) onSuccess();
      }
    } catch (err) {
      setFormData((prev) => ({ ...prev, captchaText: "" }));
      showAlert(err.response?.data?.message || "Failed to upload media.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    open,
    formData,
    file,
    errors,
    submitting,
    setCaptchaId,
    handleOpen,
    handleClose,
    handleChange,
    handleFileChange,
    handleSubmit,
  };
};
