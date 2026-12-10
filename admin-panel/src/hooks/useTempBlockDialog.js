import { useState } from "react";
import { tempBlockUserLoginApi } from "../services/admin.service";
import { useUI } from "../context/UIContext";

export const useTempBlockDialog = ({ onSuccess } = {}) => {
  const { showAlert } = useUI();

  const [open, setOpen] = useState(false);
  const [targetUser, setTargetUser] = useState(null);
  const [durationMinutes, setDurationMinutes] = useState("30");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleOpen = (userObj) => {
    setTargetUser(userObj);
    setDurationMinutes("30");
    setReason("");
    setOpen(true);
  };

  const handleClose = () => {
    if (!submitting) {
      setOpen(false);
      setTargetUser(null);
    }
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!targetUser?.userId) return;

    const mins = Number(durationMinutes);
    if (!mins || mins < 1 || mins > 10080) {
      showAlert("Please enter a valid duration between 1 and 10080 minutes.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await tempBlockUserLoginApi(targetUser.userId, {
        durationMinutes: mins,
        reason,
      });
      showAlert(res.message || "User login temporarily blocked.", "success");
      setOpen(false);
      setTargetUser(null);
      if (onSuccess) onSuccess();
    } catch (err) {
      showAlert(err.response?.data?.message || "Failed to block user login.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    open,
    targetUser,
    durationMinutes,
    setDurationMinutes,
    reason,
    setReason,
    submitting,
    handleOpen,
    handleClose,
    handleSubmit,
  };
};
