import { useState, useEffect, useCallback } from "react";
import { getAdminStatsApi } from "../services/admin.service";
import { useUI } from "../context/UIContext";

export const useAdminDashboard = () => {
  const { showAlert } = useUI();
  const [stats, setStats] = useState({
    totalRegisteredUsers: 0,
    totalUsers: 0,
    activeUsers: 0,
    suspendedUsers: 0,
    monthlyExpensesCount: 0,
    totalExpensesCount: 0,
    monthlyExpensesAmount: 0,
    totalExpensesAmount: 0,
    incompleteProfileUsersCount: 0,
    usersWithoutAnnualIncomeCount: 0,
    usersWithAnnualIncomeCount: 0,
    highestAnnualIncome: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchDashboardStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminStatsApi();
      if (res.status === "success" && res.data) {
        setStats((prev) => ({ ...prev, ...res.data }));
      }
    } catch (err) {
      showAlert(
        err.response?.data?.message || "Failed to load admin dashboard analytics.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  return {
    stats,
    loading,
    refreshStats: fetchDashboardStats,
  };
};
