import { useState, useEffect, useCallback } from "react";
import {
  getAdminStatsApi,
  getAdminUsersApi,
  updateUserStatusApi,
} from "../services/admin.service";
import { useUI } from "../context/UIContext";

export const useUserManagement = () => {
  const { showAlert } = useUI();

  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    suspendedUsers: 0,
    adminCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    user: null,
    nextStatus: true,
    loading: false,
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, statsRes] = await Promise.all([
        getAdminUsersApi(),
        getAdminStatsApi(),
      ]);
      if (usersRes.status === "success") {
        setUsers(usersRes.data || []);
      }
      if (statsRes.status === "success" && statsRes.data) {
        setStats(statsRes.data);
      }
    } catch (err) {
      showAlert(err.response?.data?.message || "Failed to load user management data.", "error");
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const requestToggleStatus = (targetUser) => {
    setConfirmDialog({
      open: true,
      user: targetUser,
      nextStatus: !targetUser.is_active,
      loading: false,
    });
  };

  const cancelToggleStatus = () => {
    if (!confirmDialog.loading) {
      setConfirmDialog({ open: false, user: null, nextStatus: true, loading: false });
    }
  };

  const confirmToggleStatus = async () => {
    const target = confirmDialog.user;
    if (!target) return;

    setConfirmDialog((prev) => ({ ...prev, loading: true }));
    try {
      const res = await updateUserStatusApi(target.id, confirmDialog.nextStatus);
      setConfirmDialog({ open: false, user: null, nextStatus: true, loading: false });

      if (res.status === "success") {
        showAlert(res.message || "User status updated.", "success");
        await fetchData();
      }
    } catch (err) {
      setConfirmDialog((prev) => ({ ...prev, loading: false }));
      showAlert(err.response?.data?.message || "Failed to update user status.", "error");
    }
  };

  return {
    users,
    stats,
    loading,
    confirmDialog,
    fetchData,
    requestToggleStatus,
    cancelToggleStatus,
    confirmToggleStatus,
  };
};
