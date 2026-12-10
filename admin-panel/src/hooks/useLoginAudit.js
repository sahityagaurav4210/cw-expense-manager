import { useState, useEffect, useCallback } from "react";
import {
  getAdminActiveSessionsApi,
  getAdminLoginHistoryApi,
  getAdminAuditLogsApi,
  revokeUserSessionApi,
  forceLogoutAllUserSessionsApi,
  unblockUserLoginApi,
} from "../services/admin.service";
import { useUI } from "../context/UIContext";
import { useTempBlockDialog } from "./useTempBlockDialog";

export const useLoginAudit = () => {
  const { showAlert } = useUI();

  const [activeTab, setActiveTab] = useState(0); // 0: Active Sessions, 1: Login History, 2: Audit Trail
  const [sessions, setSessions] = useState([]);
  const [loginHistory, setLoginHistory] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    actionType: null, // 'REVOKE_SESSION' | 'LOGOUT_ALL' | 'UNBLOCK_LOGIN'
    heading: "",
    text: "",
    okBtnTxt: "Yes, Confirm",
    payload: null,
    loading: false,
  });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sessionsRes, loginRes, auditRes] = await Promise.all([
        getAdminActiveSessionsApi(),
        getAdminLoginHistoryApi({ limit: 100 }),
        getAdminAuditLogsApi({ limit: 100 }),
      ]);

      if (sessionsRes.status === "success") setSessions(sessionsRes.data || []);
      if (loginRes.status === "success") setLoginHistory(loginRes.data || []);
      if (auditRes.status === "success") setAuditLogs(auditRes.data || []);
    } catch (err) {
      showAlert(err.response?.data?.message || "Failed to load login & audit data.", "error");
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const tempBlockDialog = useTempBlockDialog({
    onSuccess: fetchAll,
  });

  const requestRevokeSession = (session) => {
    setConfirmDialog({
      open: true,
      actionType: "REVOKE_SESSION",
      heading: "Force Logout Session",
      text: `Are you sure you want to log out "${session.userName}" (${session.userEmail}) from ${session.device} (IP: ${session.ipAddress})?`,
      okBtnTxt: "Yes, Log out",
      payload: session,
      loading: false,
    });
  };

  const requestForceLogoutAll = (userInfo) => {
    setConfirmDialog({
      open: true,
      actionType: "LOGOUT_ALL",
      heading: "Force Logout All Sessions",
      text: `Are you sure you want to terminate ALL active sessions for "${userInfo.userName}" (${userInfo.userEmail})?`,
      okBtnTxt: "Yes, Logout All",
      payload: userInfo,
      loading: false,
    });
  };

  const requestUnblockLogin = (userInfo) => {
    setConfirmDialog({
      open: true,
      actionType: "UNBLOCK_LOGIN",
      heading: "Remove Temporary Login Block",
      text: `Remove the temporary login restriction for "${userInfo.userName}" (${userInfo.userEmail})?`,
      okBtnTxt: "Yes, Unblock",
      payload: userInfo,
      loading: false,
    });
  };

  const cancelConfirm = () => {
    if (!confirmDialog.loading) {
      setConfirmDialog((prev) => ({ ...prev, open: false, payload: null }));
    }
  };

  const executeConfirm = async () => {
    const { actionType, payload } = confirmDialog;
    if (!payload) return;

    setConfirmDialog((prev) => ({ ...prev, loading: true }));
    try {
      let res;
      if (actionType === "REVOKE_SESSION") {
        res = await revokeUserSessionApi(payload.userId, payload.sessionId);
      } else if (actionType === "LOGOUT_ALL") {
        res = await forceLogoutAllUserSessionsApi(payload.userId);
      } else if (actionType === "UNBLOCK_LOGIN") {
        res = await unblockUserLoginApi(payload.userId);
      }

      setConfirmDialog({
        open: false,
        actionType: null,
        heading: "",
        text: "",
        okBtnTxt: "Yes, Confirm",
        payload: null,
        loading: false,
      });

      showAlert(res?.message || "Action completed successfully.", "success");
      await fetchAll();
    } catch (err) {
      setConfirmDialog((prev) => ({ ...prev, loading: false }));
      showAlert(err.response?.data?.message || "Operation failed.", "error");
    }
  };

  return {
    activeTab,
    setActiveTab,
    sessions,
    loginHistory,
    auditLogs,
    loading,
    confirmDialog,
    tempBlockDialog,
    fetchAll,
    requestRevokeSession,
    requestForceLogoutAll,
    requestUnblockLogin,
    cancelConfirm,
    executeConfirm,
  };
};
