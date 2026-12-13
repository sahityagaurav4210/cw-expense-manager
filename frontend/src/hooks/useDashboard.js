import { useState, useEffect, useCallback } from "react";
import { getDashboardMetricsApi } from "../services/dashboard.service";
import { useUI } from "../context/UIContext";
import dayjs from "dayjs";

export const useDashboard = () => {
  const { showAlert } = useUI();
  const [selectedBudgetId, setSelectedBudgetId] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(dayjs().format("YYYY-MM"));
  const [metrics, setMetrics] = useState(null);
  const intervalMinutes = Math.max(1, parseInt(import.meta.env.VITE_METRICS_INTERVAL_MINUTES || "2", 10) || 2);
  const intervalSeconds = intervalMinutes * 60;
  const [loading, setLoading] = useState(true);
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState(intervalSeconds);

  const fetchMetrics = useCallback(
    async (budgetIdParam, monthParam) => {
      setLoading(true);
      try {
        const bId = budgetIdParam !== undefined ? budgetIdParam : selectedBudgetId;
        const mVal = monthParam !== undefined ? monthParam : selectedMonth;

        const params = {};
        if (bId && bId !== "month") {
          params.budgetId = bId;
        } else if (bId === "month") {
          params.budgetId = "month";
          params.month = mVal;
        }

        const res = await getDashboardMetricsApi(params);
        setMetrics(res.data);

        if (res.data?.selectedBudget?.id && !bId) {
          setSelectedBudgetId(res.data.selectedBudget.id);
        }
        if (res.data?.targetMonth) {
          setSelectedMonth(res.data.targetMonth);
        }
      } catch (err) {
        showAlert(
          err.response?.data?.message || "Failed to load dashboard metrics.",
          "error"
        );
      } finally {
        setLoading(false);
        setSecondsUntilRefresh(intervalSeconds);
      }
    },
    [selectedBudgetId, selectedMonth, showAlert, intervalSeconds]
  );

  useEffect(() => {
    fetchMetrics();

    const intervalId = setInterval(() => {
      fetchMetrics();
    }, intervalSeconds * 1000);

    const countdownId = setInterval(() => {
      setSecondsUntilRefresh((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      clearInterval(intervalId);
      clearInterval(countdownId);
    };
  }, [fetchMetrics, intervalSeconds]);

  const handleBudgetChange = (e) => {
    const val = e.target.value;
    setSelectedBudgetId(val);
    fetchMetrics(val, selectedMonth);
  };

  const handleMonthChange = (e) => {
    const val = e.target.value;
    setSelectedMonth(val);
    fetchMetrics("month", val);
  };

  return {
    selectedBudgetId,
    selectedMonth,
    metrics,
    loading,
    secondsUntilRefresh,
    handleBudgetChange,
    handleMonthChange,
    fetchMetrics,
  };
};
