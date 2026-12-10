import axiosInstance from "../api/axiosInstance";

export const getAdminStatsApi = async () => {
  const response = await axiosInstance.get("/admin/stats");
  return response.data;
};

export const getAdminUsersApi = async () => {
  const response = await axiosInstance.get("/admin/users");
  return response.data;
};

export const updateUserStatusApi = async (userId, is_active) => {
  const response = await axiosInstance.patch(`/admin/users/${userId}/status`, { is_active });
  return response.data;
};

export const getAdminActiveSessionsApi = async () => {
  const response = await axiosInstance.get("/admin/sessions");
  return response.data;
};

export const revokeUserSessionApi = async (userId, sessionId) => {
  const response = await axiosInstance.delete(
    `/admin/sessions/${userId}/${encodeURIComponent(sessionId)}`
  );
  return response.data;
};

export const forceLogoutAllUserSessionsApi = async (userId) => {
  const response = await axiosInstance.post(`/admin/users/${userId}/logout-all`);
  return response.data;
};

export const tempBlockUserLoginApi = async (userId, { durationMinutes, reason }) => {
  const response = await axiosInstance.post(`/admin/users/${userId}/block-login`, {
    durationMinutes,
    reason,
  });
  return response.data;
};

export const unblockUserLoginApi = async (userId) => {
  const response = await axiosInstance.delete(`/admin/users/${userId}/block-login`);
  return response.data;
};

export const getAdminLoginHistoryApi = async (params = {}) => {
  const response = await axiosInstance.get("/admin/login-history", { params });
  return response.data;
};

export const getAdminAuditLogsApi = async (params = {}) => {
  const response = await axiosInstance.get("/admin/audit-logs", { params });
  return response.data;
};
